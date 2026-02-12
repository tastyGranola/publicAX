"""DataService - Core service for dataset loading, caching, and configuration"""

import hashlib
import logging
import uuid
from dataclasses import dataclass
from datetime import datetime
from typing import Dict, List, Optional, Any, Tuple

import pandas as pd

logger = logging.getLogger(__name__)


@dataclass
class DatasetState:
    """Internal state for a configured dataset"""
    dataset_id: str
    df: pd.DataFrame
    years: List[int]
    target_column: str
    null_threshold: float
    dropped_columns: List[str]
    feature_groups: Optional[List[str]]
    split_type: str
    split_config: dict
    dataset_hash: str
    created_at: datetime
    experiment_id: Optional[str] = None
    config_run_id: Optional[str] = None


class DataService:
    """Service for loading, caching, and configuring health survey datasets"""

    def __init__(self, data_path: str):
        """
        Initialize the data service.

        Args:
            data_path: Path to the CSV file containing health survey data
        """
        self._data_path = data_path
        self._raw_cache: Optional[pd.DataFrame] = None
        self._datasets: Dict[str, DatasetState] = {}

    def _load_raw_data(self) -> pd.DataFrame:
        """
        Load raw CSV data with memory optimization.

        Returns:
            DataFrame with optimized dtypes
        """
        if self._raw_cache is not None:
            logger.info("Using cached raw data")
            return self._raw_cache

        logger.info(f"Loading CSV from {self._data_path}")

        # Load CSV with PyArrow engine for faster I/O
        df = pd.read_csv(self._data_path, engine='pyarrow')

        # Log initial memory usage
        mem_usage_before = df.memory_usage(deep=True).sum() / 1024**2
        logger.info(f"Memory usage before optimization: {mem_usage_before:.2f} MB")

        # Optimize memory: convert object columns with low cardinality to category
        for col in df.select_dtypes(include=['object']).columns:
            num_unique = df[col].nunique()
            num_total = len(df)
            if num_unique / num_total < 0.05:  # Less than 5% unique values
                df[col] = df[col].astype('category')

        # Log optimized memory usage
        mem_usage_after = df.memory_usage(deep=True).sum() / 1024**2
        logger.info(f"Memory usage after optimization: {mem_usage_after:.2f} MB")
        logger.info(f"Memory reduction: {mem_usage_before - mem_usage_after:.2f} MB ({(1 - mem_usage_after/mem_usage_before)*100:.1f}%)")

        # Cache the raw data
        self._raw_cache = df

        return df

    def load_dataset(self, years: List[int]) -> str:
        """
        Load dataset filtered by years.

        Args:
            years: List of years to include (e.g., [2017, 2018])

        Returns:
            dataset_id: Unique identifier for the loaded dataset

        Raises:
            FileNotFoundError: If CSV file doesn't exist
            ValueError: If no data found for requested years
        """
        # Load raw data (cached if already loaded)
        df_raw = self._load_raw_data()

        # Filter by years
        if 'examin_year' not in df_raw.columns:
            raise ValueError("Dataset missing 'examin_year' column")

        df_filtered = df_raw[df_raw['examin_year'].isin(years)].copy()

        if len(df_filtered) == 0:
            raise ValueError(f"No data found for years {years}")

        # Generate dataset ID
        dataset_id = str(uuid.uuid4())

        # Create initial dataset state (unconfigured)
        state = DatasetState(
            dataset_id=dataset_id,
            df=df_filtered,
            years=years,
            target_column="",  # Not configured yet
            null_threshold=0.0,
            dropped_columns=[],
            feature_groups=None,
            split_type="",
            split_config={},
            dataset_hash="",
            created_at=datetime.now()
        )

        self._datasets[dataset_id] = state

        logger.info(f"Dataset {dataset_id} loaded: {len(df_filtered)} rows, {len(df_filtered.columns)} columns, years {years}")

        return dataset_id

    def get_null_rates(self, dataset_id: str) -> Dict[str, float]:
        """Get null percentage for every column in the dataset."""
        if dataset_id not in self._datasets:
            raise ValueError(f"Dataset {dataset_id} not found")
        df = self._datasets[dataset_id].df
        return (df.isnull().sum() / len(df)).to_dict()

    def configure_dataset(
        self,
        dataset_id: str,
        target_column: str,
        null_threshold: float,
        feature_groups: Optional[List[str]] = None,
        split_type: str = "random",
        split_config: Dict[str, Any] = None,
        exclude_columns: Optional[List[str]] = None,
        include_columns: Optional[List[str]] = None
    ) -> Dict[str, Any]:
        """
        Configure dataset: apply NULL threshold, feature group selection, and split config.

        Args:
            dataset_id: Dataset identifier
            target_column: Name of target variable column
            null_threshold: Drop columns with null proportion > this threshold
            feature_groups: Optional list of column prefixes to keep (e.g., ['dia_', 'cob_'])
            split_type: 'random' or 'temporal'
            split_config: Split configuration dict (ratio, seed, years, etc.)

        Returns:
            Configuration summary dict

        Raises:
            ValueError: If dataset_id not found or target_column doesn't exist
        """
        if dataset_id not in self._datasets:
            raise ValueError(f"Dataset {dataset_id} not found")

        state = self._datasets[dataset_id]
        df = state.df.copy()

        # Validate target column exists
        if target_column not in df.columns:
            raise ValueError(f"Target column '{target_column}' not found in dataset")

        columns_before = len(df.columns)
        dropped_columns = []

        # Apply NULL threshold filtering
        null_proportions = df.isnull().sum() / len(df)
        cols_to_drop = null_proportions[null_proportions > null_threshold].index.tolist()

        # Never drop target column, examin_year, or user-pinned columns
        protected = {target_column, 'examin_year'}
        if include_columns:
            protected.update(include_columns)
        cols_to_drop = [c for c in cols_to_drop if c not in protected]

        if cols_to_drop:
            df = df.drop(columns=cols_to_drop)
            dropped_columns = cols_to_drop
            logger.info(f"Dropped {len(cols_to_drop)} columns exceeding null threshold {null_threshold}")

        # Apply feature group selection if provided
        if feature_groups:
            # Keep only columns matching selected groups, plus target and examin_year
            selected_cols = [target_column, 'examin_year']

            # Import codebook for category-based resolution
            from app.dependencies import codebook_service

            for col in df.columns:
                if col in selected_cols:
                    continue

                matched = False
                if codebook_service.is_loaded:
                    # Try codebook category matching (depth2 name)
                    cat = codebook_service.get_category(col)
                    if cat:
                        _, depth2 = cat
                        if depth2 in feature_groups:
                            matched = True

                if not matched:
                    # Fallback: prefix-based matching
                    for prefix in feature_groups:
                        if col.startswith(prefix):
                            matched = True
                            break

                if matched:
                    selected_cols.append(col)

            # Columns dropped by feature group selection
            group_dropped = [c for c in df.columns if c not in selected_cols]
            if group_dropped:
                df = df[selected_cols]
                dropped_columns.extend(group_dropped)
                logger.info(f"Selected {len(selected_cols)} columns from feature groups {feature_groups}")

        # Apply individual column exclusions
        if exclude_columns:
            cols_to_exclude = [c for c in exclude_columns if c in df.columns and c not in [target_column, 'examin_year']]
            if cols_to_exclude:
                df = df.drop(columns=cols_to_exclude)
                dropped_columns.extend(cols_to_exclude)
                logger.info(f"Excluded {len(cols_to_exclude)} individual columns: {cols_to_exclude}")

        columns_after = len(df.columns)
        feature_count = columns_after - 1  # Exclude target column (and examin_year is metadata)

        # Store split configuration
        if split_config is None:
            split_config = {}

        # Update dataset state
        state.df = df
        state.target_column = target_column
        state.null_threshold = null_threshold
        state.dropped_columns = dropped_columns
        state.feature_groups = feature_groups
        state.split_type = split_type
        state.split_config = split_config

        # Compute dataset hash for reproducibility
        state.dataset_hash = self._compute_dataset_hash(state)

        logger.info(f"Dataset {dataset_id} configured: {columns_before} -> {columns_after} columns, hash={state.dataset_hash[:8]}")

        return {
            "dataset_id": dataset_id,
            "dataset_hash": state.dataset_hash,
            "target_column": target_column,
            "null_threshold": null_threshold,
            "columns_before": columns_before,
            "columns_after": columns_after,
            "dropped_columns": dropped_columns,
            "selected_feature_groups": feature_groups,
            "feature_count": feature_count,
            "split_type": split_type,
            "split_info": split_config,
            "rows": len(df),
            "columns": columns_after
        }

    def _apply_split(self, state: DatasetState) -> Optional[Tuple[pd.DataFrame, pd.DataFrame]]:
        """
        Apply train/test split based on configured split_type and split_config.

        Returns:
            Tuple of (train_df, test_df) or None if split not configured
        """
        if not state.split_type or not state.target_column:
            return None

        df = state.df

        if state.split_type == "temporal":
            train_years = state.split_config.get("temporal_train_years")
            test_years = state.split_config.get("temporal_test_years")
            if not train_years or not test_years:
                return None
            train_df = df[df['examin_year'].isin(train_years)]
            test_df = df[df['examin_year'].isin(test_years)]
        else:
            # Random split
            ratio = state.split_config.get("ratio", 0.2)
            seed = state.split_config.get("seed", 42)
            test_df = df.sample(frac=ratio, random_state=seed)
            train_df = df.drop(test_df.index)

        return train_df, test_df

    def get_summary(self, dataset_id: str) -> Dict[str, Any]:
        """
        Get comprehensive summary of dataset.

        Args:
            dataset_id: Dataset identifier

        Returns:
            Summary dict with rows, columns, distributions, null summary, etc.

        Raises:
            ValueError: If dataset_id not found
        """
        if dataset_id not in self._datasets:
            raise ValueError(f"Dataset {dataset_id} not found")

        state = self._datasets[dataset_id]
        df = state.df

        # Year distribution
        year_dist = df['examin_year'].value_counts().to_dict()

        # Target distribution (if configured)
        target_dist = {}
        if state.target_column:
            target_dist = df[state.target_column].value_counts().to_dict()
            # Convert keys to strings for JSON serialization
            target_dist = {str(k): int(v) for k, v in target_dist.items()}

        # Null summary: top 20 columns with highest null percentage
        null_props = df.isnull().sum() / len(df)
        null_props_sorted = null_props.sort_values(ascending=False).head(20)
        null_summary = {col: float(prop) for col, prop in null_props_sorted.items()}

        # Feature groups: extract prefixes and count
        feature_groups = self.get_column_prefixes(dataset_id)

        # Split configured
        split_configured = bool(state.split_type)

        # Split-level target distribution
        target_dist_train: Optional[Dict[str, int]] = None
        target_dist_test: Optional[Dict[str, int]] = None
        split_info: Optional[Dict[str, Any]] = None

        split_result = self._apply_split(state)
        if split_result is not None and state.target_column:
            train_df, test_df = split_result

            train_vc = train_df[state.target_column].value_counts().to_dict()
            target_dist_train = {str(k): int(v) for k, v in train_vc.items()}

            test_vc = test_df[state.target_column].value_counts().to_dict()
            target_dist_test = {str(k): int(v) for k, v in test_vc.items()}

            split_info = {
                "split_type": state.split_type,
                "train_rows": len(train_df),
                "test_rows": len(test_df),
            }

        return {
            "dataset_id": dataset_id,
            "rows": len(df),
            "columns": len(df.columns),
            "target_column": state.target_column,
            "target_distribution": target_dist,
            "year_distribution": year_dist,
            "null_summary": null_summary,
            "feature_groups": feature_groups,
            "split_configured": split_configured,
            "target_distribution_train": target_dist_train,
            "target_distribution_test": target_dist_test,
            "split_info": split_info,
            "experiment_id": state.experiment_id,
            "config_run_id": state.config_run_id
        }

    def get_dataset(self, dataset_id: str) -> pd.DataFrame:
        """
        Get DataFrame for a dataset.

        Args:
            dataset_id: Dataset identifier

        Returns:
            DataFrame

        Raises:
            ValueError: If dataset_id not found
        """
        if dataset_id not in self._datasets:
            raise ValueError(f"Dataset {dataset_id} not found")

        return self._datasets[dataset_id].df

    def get_state(self, dataset_id: str) -> Dict[str, Any]:
        """
        Get state dictionary for a dataset.

        Args:
            dataset_id: Dataset identifier

        Returns:
            Dictionary with state information (target_column, null_threshold, etc.)

        Raises:
            ValueError: If dataset_id not found
        """
        if dataset_id not in self._datasets:
            raise ValueError(f"Dataset {dataset_id} not found")

        state = self._datasets[dataset_id]
        return {
            'target_column': state.target_column,
            'null_threshold': state.null_threshold,
            'feature_groups': state.feature_groups,
            'split_type': state.split_type,
            'split_config': state.split_config,
            'dataset_hash': state.dataset_hash
        }

    def get_column_prefixes(self, dataset_id: str) -> Dict[str, int]:
        """
        Extract column prefixes and count columns per prefix.

        Args:
            dataset_id: Dataset identifier

        Returns:
            Dict mapping prefix to column count

        Raises:
            ValueError: If dataset_id not found
        """
        if dataset_id not in self._datasets:
            raise ValueError(f"Dataset {dataset_id} not found")

        df = self._datasets[dataset_id].df

        prefix_counts: Dict[str, int] = {}

        for col in df.columns:
            # Extract prefix (first part before '_')
            if '_' in col:
                prefix = col.split('_')[0] + '_'
            else:
                prefix = 'other'

            prefix_counts[prefix] = prefix_counts.get(prefix, 0) + 1

        # Sort by count descending
        prefix_counts = dict(sorted(prefix_counts.items(), key=lambda x: x[1], reverse=True))

        return prefix_counts

    def _compute_dataset_hash(self, state: DatasetState) -> str:
        """
        Compute SHA256 hash of dataset configuration for reproducibility.

        Args:
            state: Dataset state

        Returns:
            Hex digest of hash
        """
        # Create canonical string representation of configuration
        config_str = (
            f"years={sorted(state.years)}"
            f"|target={state.target_column}"
            f"|null_threshold={state.null_threshold}"
            f"|feature_groups={sorted(state.feature_groups or [])}"
            f"|split_type={state.split_type}"
            f"|split_config={sorted(state.split_config.items())}"
        )

        return hashlib.sha256(config_str.encode()).hexdigest()
