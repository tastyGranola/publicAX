"""Visualization service for generating EDA plots"""

import matplotlib
matplotlib.use('Agg')  # Must be set before importing pyplot

import matplotlib.pyplot as plt
import seaborn as sns
import missingno as msno
import numpy as np
import pandas as pd
from io import BytesIO
from typing import Optional


class VisualizationService:
    """Service for generating visualization images for EDA"""

    def __init__(self):
        """Initialize visualization service with default settings"""
        sns.set_style("whitegrid")
        plt.rcParams['figure.facecolor'] = 'white'

    @staticmethod
    def detect_column_type(series: pd.Series, threshold: int = 20) -> str:
        """
        Detect if column is categorical or continuous.

        Args:
            series: Pandas series to analyze
            threshold: Max unique values to consider categorical

        Returns:
            'categorical' or 'continuous'
        """
        if series.dtype == 'object' or series.dtype.name == 'category':
            return 'categorical'
        if series.nunique() < threshold:
            return 'categorical'
        return 'continuous'

    def generate_missing_matrix(
        self,
        df: pd.DataFrame,
        n_columns: int = 50,
        sort_by_year: bool = True
    ) -> BytesIO:
        """
        Generate missingno matrix visualization.

        Args:
            df: DataFrame to visualize
            n_columns: Number of top-null columns to show (max 50)
            sort_by_year: Sort by examin_year if True

        Returns:
            BytesIO buffer containing PNG image
        """
        try:
            # Sort by year if requested and column exists
            if sort_by_year and 'examin_year' in df.columns:
                df = df.sort_values('examin_year')

            # Compute null rates per column
            null_rates = df.isnull().mean()

            # Select top n_columns by null rate (cap at 50)
            n_columns = min(n_columns, 50)
            top_null_cols = null_rates.nlargest(n_columns).index.tolist()
            df_subset = df[top_null_cols]

            # Create figure
            fig = plt.figure(figsize=(14, 8))
            msno.matrix(
                df_subset,
                figsize=(14, 8),
                fontsize=10,
                sparkline=False,
                labels=True,
                sort=None,
                ax=plt.gca()
            )

            plt.title(f"Missing Data Pattern (top {len(top_null_cols)} columns, sorted by year)",
                     fontsize=14, pad=20)

            # Save to buffer
            buf = BytesIO()
            plt.savefig(buf, format='png', dpi=150, bbox_inches='tight')
            plt.close('all')
            buf.seek(0)

            return buf

        except Exception as e:
            plt.close('all')
            raise RuntimeError(f"Failed to generate missing matrix: {str(e)}")

    def generate_missing_bar(
        self,
        df: pd.DataFrame,
        n_columns: int = 50
    ) -> BytesIO:
        """
        Generate missingno bar chart visualization.

        Args:
            df: DataFrame to visualize
            n_columns: Number of top-null columns to show (max 50)

        Returns:
            BytesIO buffer containing PNG image
        """
        try:
            # Compute null rates per column
            null_rates = df.isnull().mean()

            # Select top n_columns by null rate (cap at 50)
            n_columns = min(n_columns, 50)
            top_null_cols = null_rates.nlargest(n_columns).index.tolist()
            df_subset = df[top_null_cols]

            # Create figure
            fig = plt.figure(figsize=(14, 6))
            msno.bar(
                df_subset,
                figsize=(14, 6),
                fontsize=10,
                sort='ascending',
                ax=plt.gca()
            )

            plt.title(f"Missing Data Counts (top {len(top_null_cols)} columns)",
                     fontsize=14, pad=20)

            # Save to buffer
            buf = BytesIO()
            plt.savefig(buf, format='png', dpi=150, bbox_inches='tight')
            plt.close('all')
            buf.seek(0)

            return buf

        except Exception as e:
            plt.close('all')
            raise RuntimeError(f"Failed to generate missing bar: {str(e)}")

    def generate_correlation_heatmap(
        self,
        df: pd.DataFrame,
        method: str = 'pearson',
        threshold: float = 0.0,
        figsize: tuple = (12, 10)
    ) -> BytesIO:
        """
        Generate correlation heatmap with threshold masking.

        Args:
            df: DataFrame with numeric columns
            method: Correlation method ('pearson', 'spearman', 'kendall')
            threshold: Hide correlations below |r| threshold
            figsize: Figure size tuple

        Returns:
            BytesIO buffer containing PNG image
        """
        try:
            # Compute correlation
            corr_matrix = df.corr(method=method, min_periods=10)

            # Apply threshold mask (hide weak correlations)
            threshold_mask = np.abs(corr_matrix) < threshold

            # Apply upper triangle mask (avoid duplicates)
            upper_triangle_mask = np.triu(np.ones_like(corr_matrix, dtype=bool), k=1)

            # Combine masks
            combined_mask = np.logical_or(threshold_mask, upper_triangle_mask)

            # Create figure
            fig, ax = plt.subplots(figsize=figsize)

            # Determine if we should annotate (only for small matrices)
            annotate = len(corr_matrix) <= 20

            sns.heatmap(
                corr_matrix,
                annot=annotate,
                fmt='.2f',
                mask=combined_mask,
                cmap='coolwarm',
                center=0,
                square=True,
                vmin=-1,
                vmax=1,
                cbar_kws={'label': 'Correlation'},
                ax=ax
            )

            plt.title(f"Correlation Heatmap ({method.capitalize()})",
                     fontsize=14, pad=20)
            plt.tight_layout()

            # Save to buffer
            buf = BytesIO()
            plt.savefig(buf, format='png', dpi=150, bbox_inches='tight')
            plt.close('all')
            buf.seek(0)

            return buf

        except Exception as e:
            plt.close('all')
            raise RuntimeError(f"Failed to generate correlation heatmap: {str(e)}")

    def generate_target_correlation_bar(
        self,
        df: pd.DataFrame,
        target_column: str,
        method: str = 'pearson'
    ) -> BytesIO:
        """
        Generate bar chart of feature correlations with target.

        Args:
            df: DataFrame with numeric columns
            target_column: Target column name
            method: Correlation method

        Returns:
            BytesIO buffer containing PNG image
        """
        try:
            # Compute correlation with target
            correlations = df.corr(method=method, min_periods=10)[target_column]

            # Remove target self-correlation
            correlations = correlations.drop(target_column, errors='ignore')

            # Sort by absolute correlation
            correlations_sorted = correlations.reindex(
                correlations.abs().sort_values(ascending=True).index
            )

            # Create figure
            fig, ax = plt.subplots(figsize=(10, max(6, len(correlations_sorted) * 0.3)))

            # Color bars by sign
            colors = ['red' if x < 0 else 'blue' for x in correlations_sorted]

            ax.barh(range(len(correlations_sorted)), correlations_sorted, color=colors, alpha=0.7)
            ax.set_yticks(range(len(correlations_sorted)))
            ax.set_yticklabels(correlations_sorted.index, fontsize=8)
            ax.set_xlabel('Correlation Coefficient', fontsize=12)
            ax.set_title(f"Feature Correlation with {target_column} ({method.capitalize()})",
                        fontsize=14, pad=20)
            ax.axvline(x=0, color='black', linestyle='-', linewidth=0.8)
            ax.grid(True, alpha=0.3)

            plt.tight_layout()

            # Save to buffer
            buf = BytesIO()
            plt.savefig(buf, format='png', dpi=150, bbox_inches='tight')
            plt.close('all')
            buf.seek(0)

            return buf

        except Exception as e:
            plt.close('all')
            raise RuntimeError(f"Failed to generate target correlation bar: {str(e)}")

    def generate_box_plot(
        self,
        df: pd.DataFrame,
        column: str,
        target_column: Optional[str] = None,
        figsize: tuple = (8, 6)
    ) -> BytesIO:
        """
        Generate box plot for a column.

        Args:
            df: DataFrame
            column: Column to plot
            target_column: Optional target for grouping
            figsize: Figure size tuple

        Returns:
            BytesIO buffer containing PNG image
        """
        try:
            fig, ax = plt.subplots(figsize=figsize)

            if target_column:
                sns.boxplot(data=df, x=target_column, y=column, ax=ax)
                plt.title(f"Box Plot: {column} by {target_column}", fontsize=14, pad=20)
            else:
                sns.boxplot(data=df, y=column, ax=ax)
                plt.title(f"Box Plot: {column}", fontsize=14, pad=20)

            plt.tight_layout()

            # Save to buffer
            buf = BytesIO()
            plt.savefig(buf, format='png', dpi=150, bbox_inches='tight')
            plt.close('all')
            buf.seek(0)

            return buf

        except Exception as e:
            plt.close('all')
            raise RuntimeError(f"Failed to generate box plot: {str(e)}")

    def generate_violin_plot(
        self,
        df: pd.DataFrame,
        column: str,
        target_column: Optional[str] = None,
        figsize: tuple = (8, 6)
    ) -> BytesIO:
        """
        Generate violin plot for a column.

        Args:
            df: DataFrame
            column: Column to plot
            target_column: Optional target for grouping
            figsize: Figure size tuple

        Returns:
            BytesIO buffer containing PNG image
        """
        try:
            fig, ax = plt.subplots(figsize=figsize)

            if target_column:
                sns.violinplot(data=df, x=target_column, y=column, ax=ax)
                plt.title(f"Violin Plot: {column} by {target_column}", fontsize=14, pad=20)
            else:
                sns.violinplot(data=df, y=column, ax=ax)
                plt.title(f"Violin Plot: {column}", fontsize=14, pad=20)

            plt.tight_layout()

            # Save to buffer
            buf = BytesIO()
            plt.savefig(buf, format='png', dpi=150, bbox_inches='tight')
            plt.close('all')
            buf.seek(0)

            return buf

        except Exception as e:
            plt.close('all')
            raise RuntimeError(f"Failed to generate violin plot: {str(e)}")
