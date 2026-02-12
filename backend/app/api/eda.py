"""EDA API endpoints for exploratory data analysis"""

import numpy as np
import pandas as pd
from fastapi import APIRouter, HTTPException
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import StreamingResponse

from app.models.requests import (
    MissingDataRequest,
    ColumnStatsRequest,
    DistributionRequest,
    CorrelationRequest,
    BoxViolinRequest
)
from app.models.responses import (
    ColumnStats,
    ColumnStatsResponse,
    DistributionData,
    FeatureGroupSummary
)
from app.dependencies import data_service, viz_service

router = APIRouter()


@router.post("/missing-data")
async def generate_missing_data_chart(request: MissingDataRequest):
    """
    Generate missingno visualization (matrix, bar chart, or nullity heatmap).

    Supports optional feature group or column-level filtering.
    Returns PNG image showing missing data patterns.
    """
    try:
        # Get dataset
        df = data_service.get_dataset(request.dataset_id)

        # Apply column filtering
        if request.columns:
            # Use explicitly specified columns
            valid_cols = [c for c in request.columns if c in df.columns]
            if not valid_cols:
                raise ValueError("None of the specified columns found in dataset")
            df = df[valid_cols]
        elif request.feature_group:
            # Filter by prefix
            cols = [c for c in df.columns if c.startswith(request.feature_group)]
            if not cols:
                raise ValueError(f"No columns found with prefix '{request.feature_group}'")
            df = df[cols]

        # Cap n_columns per chart type
        n_columns = request.n_columns
        if request.chart_type == "heatmap":
            n_columns = min(n_columns, 30)
        elif request.chart_type == "matrix":
            n_columns = min(n_columns, 50)
        else:  # bar
            n_columns = min(n_columns, 100)

        # Generate appropriate chart type
        if request.chart_type == "matrix":
            buf = await run_in_threadpool(
                viz_service.generate_missing_matrix,
                df,
                n_columns,
                True  # sort_by_year
            )
        elif request.chart_type == "heatmap":
            buf = await run_in_threadpool(
                viz_service.generate_missing_heatmap,
                df,
                n_columns
            )
        else:  # bar
            buf = await run_in_threadpool(
                viz_service.generate_missing_bar,
                df,
                n_columns
            )

        return StreamingResponse(
            buf,
            media_type="image/png",
            headers={
                "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
                "Pragma": "no-cache"
            }
        )

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate missing data chart: {str(e)}")


@router.post("/column-stats", response_model=ColumnStatsResponse)
async def get_column_statistics(request: ColumnStatsRequest):
    """
    Get detailed statistics for columns, optionally filtered by feature group.

    Returns statistics with auto-detected column types (categorical vs continuous).
    """
    try:
        # Get dataset
        df = data_service.get_dataset(request.dataset_id)

        # Filter by feature group if specified
        if request.feature_group:
            columns = [col for col in df.columns if col.startswith(request.feature_group)]
            df_subset = df[columns]
        else:
            df_subset = df

        # Compute stats for each column
        column_stats = []
        for col in df_subset.columns:
            series = df_subset[col]
            column_type = viz_service.detect_column_type(series)

            stats = ColumnStats(
                name=col,
                dtype=str(series.dtype),
                column_type=column_type,
                null_count=int(series.isnull().sum()),
                null_pct=float(series.isnull().mean()),
                unique_count=int(series.nunique())
            )

            # Add categorical-specific stats
            if column_type == 'categorical':
                value_counts = series.value_counts().head(10)
                stats.top_values = {str(k): int(v) for k, v in value_counts.items()}

            # Add continuous-specific stats
            else:
                desc = series.describe()
                stats.mean = float(desc['mean']) if 'mean' in desc else None
                stats.std = float(desc['std']) if 'std' in desc else None
                stats.min_val = float(desc['min']) if 'min' in desc else None
                stats.max_val = float(desc['max']) if 'max' in desc else None
                stats.q25 = float(desc['25%']) if '25%' in desc else None
                stats.q50 = float(desc['50%']) if '50%' in desc else None
                stats.q75 = float(desc['75%']) if '75%' in desc else None

            column_stats.append(stats)

        return ColumnStatsResponse(
            dataset_id=request.dataset_id,
            columns=column_stats,
            total_rows=len(df)
        )

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to compute column statistics: {str(e)}")


@router.post("/distribution", response_model=DistributionData)
async def get_distribution_data(request: DistributionRequest):
    """
    Get distribution data for a single column.

    For categorical: returns value counts
    For continuous: returns histogram bins
    Optionally splits by target class.
    """
    try:
        # Get dataset and state
        df = data_service.get_dataset(request.dataset_id)
        state = data_service.get_state(request.dataset_id)

        if request.column not in df.columns:
            raise ValueError(f"Column '{request.column}' not found in dataset")

        series = df[request.column]
        column_type = viz_service.detect_column_type(series)

        # Get target column if split requested
        target_column = state.get('target_column', '') if request.split_by_target else None
        # Handle empty target column (dataset not yet configured)
        if target_column == '':
            target_column = None

        if column_type == 'categorical':
            # Categorical distribution
            if target_column and target_column in df.columns:
                # Crosstab with target
                crosstab = pd.crosstab(series, df[target_column])
                values = []
                for val in crosstab.index:
                    for target_val in crosstab.columns:
                        values.append({
                            'value': str(val),
                            'count': int(crosstab.loc[val, target_val]),
                            'target_class': str(target_val)
                        })
            else:
                # Simple value counts
                value_counts = series.value_counts()
                values = [
                    {'value': str(k), 'count': int(v)}
                    for k, v in value_counts.items()
                ]

            return DistributionData(
                column=request.column,
                column_type=column_type,
                values=values
            )

        else:
            # Continuous distribution - use histogram
            if target_column and target_column in df.columns:
                # Histogram split by target
                bins_data = []
                for target_val in df[target_column].unique():
                    subset = series[df[target_column] == target_val].dropna()
                    if len(subset) > 0:
                        counts, bin_edges = np.histogram(subset, bins=20)
                        for i in range(len(counts)):
                            bins_data.append({
                                'bin_start': float(bin_edges[i]),
                                'bin_end': float(bin_edges[i + 1]),
                                'count': int(counts[i]),
                                'target_class': str(target_val)
                            })
            else:
                # Simple histogram
                counts, bin_edges = np.histogram(series.dropna(), bins=20)
                bins_data = [
                    {
                        'bin_start': float(bin_edges[i]),
                        'bin_end': float(bin_edges[i + 1]),
                        'count': int(counts[i])
                    }
                    for i in range(len(counts))
                ]

            return DistributionData(
                column=request.column,
                column_type=column_type,
                values=[],
                bins=bins_data
            )

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to compute distribution: {str(e)}")


@router.post("/correlation-heatmap")
async def generate_correlation_heatmap(request: CorrelationRequest):
    """
    Generate correlation heatmap with threshold masking.

    Returns PNG image. Rejects Kendall method on datasets > 10K rows.
    """
    try:
        # Get dataset
        df = data_service.get_dataset(request.dataset_id)

        # Filter by feature group if specified
        if request.feature_group:
            columns = [col for col in df.columns if col.startswith(request.feature_group)]
        else:
            columns = df.columns.tolist()

        # Add target column if specified
        if request.target_column and request.target_column not in columns:
            columns.append(request.target_column)

        df_subset = df[columns]

        # Select only numeric columns
        df_numeric = df_subset.select_dtypes(include=[np.number])

        if len(df_numeric.columns) < 2:
            raise ValueError("Need at least 2 numeric columns for correlation")

        # Validate Kendall on large datasets
        if request.method == 'kendall' and len(df) > 10_000:
            raise ValueError(
                "Kendall correlation is limited to datasets with ≤10,000 rows due to computational cost. "
                "Please use Pearson or Spearman, or reduce your dataset size."
            )

        # Generate heatmap
        buf = await run_in_threadpool(
            viz_service.generate_correlation_heatmap,
            df_numeric,
            request.method,
            request.threshold
        )

        return StreamingResponse(
            buf,
            media_type="image/png",
            headers={
                "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
                "Pragma": "no-cache"
            }
        )

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate correlation heatmap: {str(e)}")


@router.post("/target-correlation")
async def generate_target_correlation_bar(request: CorrelationRequest):
    """
    Generate ranked bar chart of feature correlations with target.

    Returns PNG image showing features sorted by correlation strength.
    """
    try:
        # Validate target column is provided
        if not request.target_column:
            raise ValueError("target_column is required for target correlation chart")

        # Get dataset
        df = data_service.get_dataset(request.dataset_id)

        # Filter by feature group if specified
        if request.feature_group:
            columns = [col for col in df.columns if col.startswith(request.feature_group)]
        else:
            columns = df.columns.tolist()

        # Add target column
        if request.target_column not in columns:
            columns.append(request.target_column)

        df_subset = df[columns]

        # Select only numeric columns
        df_numeric = df_subset.select_dtypes(include=[np.number])

        if request.target_column not in df_numeric.columns:
            raise ValueError(f"Target column '{request.target_column}' must be numeric")

        if len(df_numeric.columns) < 2:
            raise ValueError("Need at least 2 numeric columns for correlation")

        # Validate Kendall on large datasets
        if request.method == 'kendall' and len(df) > 10_000:
            raise ValueError(
                "Kendall correlation is limited to datasets with ≤10,000 rows. "
                "Please use Pearson or Spearman."
            )

        # Generate bar chart
        buf = await run_in_threadpool(
            viz_service.generate_target_correlation_bar,
            df_numeric,
            request.target_column,
            request.method
        )

        return StreamingResponse(
            buf,
            media_type="image/png",
            headers={
                "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
                "Pragma": "no-cache"
            }
        )

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate target correlation chart: {str(e)}")


@router.post("/box-violin")
async def generate_box_violin_plot(request: BoxViolinRequest):
    """
    Generate box or violin plot for a column.

    Optionally groups by target class.
    """
    try:
        # Get dataset
        df = data_service.get_dataset(request.dataset_id)

        if request.column not in df.columns:
            raise ValueError(f"Column '{request.column}' not found in dataset")

        # Validate target column if specified
        if request.target_column and request.target_column not in df.columns:
            raise ValueError(f"Target column '{request.target_column}' not found in dataset")

        # Generate plot
        if request.plot_type == 'box':
            buf = await run_in_threadpool(
                viz_service.generate_box_plot,
                df,
                request.column,
                request.target_column
            )
        else:  # violin
            buf = await run_in_threadpool(
                viz_service.generate_violin_plot,
                df,
                request.column,
                request.target_column
            )

        return StreamingResponse(
            buf,
            media_type="image/png",
            headers={
                "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
                "Pragma": "no-cache"
            }
        )

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate plot: {str(e)}")


@router.post("/feature-group-summary", response_model=FeatureGroupSummary)
async def get_feature_group_summary(dataset_id: str, feature_group: str):
    """
    Get summary statistics for a feature group (column prefix).

    Returns aggregated stats and per-column details.
    """
    try:
        # Get dataset
        df = data_service.get_dataset(dataset_id)

        # Filter columns by prefix
        columns = [col for col in df.columns if col.startswith(feature_group)]

        if not columns:
            raise ValueError(f"No columns found with prefix '{feature_group}'")

        df_subset = df[columns]

        # Compute stats for each column
        column_stats = []
        categorical_count = 0
        continuous_count = 0
        total_null_pct = 0.0

        for col in df_subset.columns:
            series = df_subset[col]
            column_type = viz_service.detect_column_type(series)

            if column_type == 'categorical':
                categorical_count += 1
            else:
                continuous_count += 1

            null_pct = float(series.isnull().mean())
            total_null_pct += null_pct

            stats = ColumnStats(
                name=col,
                dtype=str(series.dtype),
                column_type=column_type,
                null_count=int(series.isnull().sum()),
                null_pct=null_pct,
                unique_count=int(series.nunique())
            )

            # Add type-specific stats
            if column_type == 'categorical':
                value_counts = series.value_counts().head(10)
                stats.top_values = {str(k): int(v) for k, v in value_counts.items()}
            else:
                desc = series.describe()
                stats.mean = float(desc['mean']) if 'mean' in desc else None
                stats.std = float(desc['std']) if 'std' in desc else None
                stats.min_val = float(desc['min']) if 'min' in desc else None
                stats.max_val = float(desc['max']) if 'max' in desc else None
                stats.q25 = float(desc['25%']) if '25%' in desc else None
                stats.q50 = float(desc['50%']) if '50%' in desc else None
                stats.q75 = float(desc['75%']) if '75%' in desc else None

            column_stats.append(stats)

        return FeatureGroupSummary(
            prefix=feature_group,
            column_count=len(columns),
            categorical_count=categorical_count,
            continuous_count=continuous_count,
            avg_null_pct=total_null_pct / len(columns) if columns else 0.0,
            columns=column_stats
        )

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to compute feature group summary: {str(e)}")
