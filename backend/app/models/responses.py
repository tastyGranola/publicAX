"""Response models for API endpoints"""

from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional


class DataLoadResponse(BaseModel):
    """Response model for dataset loading"""

    dataset_id: str = Field(..., description="Unique identifier for the loaded dataset")
    rows: int = Field(..., description="Number of rows in the dataset")
    columns: int = Field(..., description="Number of columns in the dataset")
    years: List[int] = Field(..., description="Years included in the dataset")
    year_distribution: Dict[int, int] = Field(..., description="Row count per year")
    column_names: List[str] = Field(..., description="List of column names")
    dtype_summary: Dict[str, int] = Field(..., description="Count of columns by dtype (int, float, object)")
    experiment_id: Optional[str] = Field(None, description="MLflow experiment ID")


class DataConfigResponse(BaseModel):
    """Response model for dataset configuration"""

    dataset_id: str = Field(..., description="Dataset identifier")
    dataset_hash: str = Field(..., description="SHA256 hash of dataset configuration")
    target_column: str = Field(..., description="Selected target column")
    null_threshold: float = Field(..., description="Applied null threshold")
    columns_before: int = Field(..., description="Column count before filtering")
    columns_after: int = Field(..., description="Column count after filtering")
    dropped_columns: List[str] = Field(..., description="List of columns dropped due to null threshold")
    selected_feature_groups: Optional[List[str]] = Field(None, description="Applied feature group prefixes")
    feature_count: int = Field(..., description="Final feature count (excluding target)")
    split_type: str = Field(..., description="Train/test split type")
    split_info: Dict[str, Any] = Field(..., description="Split configuration details")
    rows: int = Field(..., description="Number of rows in configured dataset")
    columns: int = Field(..., description="Number of columns in configured dataset")
    mlflow_run_id: Optional[str] = Field(None, description="MLflow run ID for dataset configuration")


class DataSummaryResponse(BaseModel):
    """Response model for dataset summary"""

    dataset_id: str = Field(..., description="Dataset identifier")
    rows: int = Field(..., description="Number of rows")
    columns: int = Field(..., description="Number of columns")
    target_column: str = Field(..., description="Target column name")
    target_distribution: Dict[str, int] = Field(..., description="Target variable value counts")
    year_distribution: Dict[int, int] = Field(..., description="Row count per year")
    null_summary: Dict[str, float] = Field(..., description="Top 20 columns with highest null percentage")
    feature_groups: Dict[str, int] = Field(..., description="Feature group prefix counts")
    split_configured: bool = Field(..., description="Whether split has been configured")
    target_distribution_train: Optional[Dict[str, int]] = Field(None, description="Target distribution in training set")
    target_distribution_test: Optional[Dict[str, int]] = Field(None, description="Target distribution in test set")
    split_info: Optional[Dict[str, Any]] = Field(None, description="Split metadata (type, train_rows, test_rows)")
    experiment_id: Optional[str] = Field(None, description="MLflow experiment ID")
    config_run_id: Optional[str] = Field(None, description="MLflow run ID for configuration")


class ErrorResponse(BaseModel):
    """Response model for error responses"""

    detail: str = Field(..., description="Error message")
    error_type: str = Field(..., description="Error type classification")


class ColumnStats(BaseModel):
    """Statistics for a single column"""
    name: str
    dtype: str
    column_type: str  # 'categorical' or 'continuous'
    null_count: int
    null_pct: float
    unique_count: int
    # Categorical fields
    top_values: Optional[Dict[str, int]] = None  # top 10 value counts
    # Continuous fields
    mean: Optional[float] = None
    std: Optional[float] = None
    min_val: Optional[float] = None
    max_val: Optional[float] = None
    q25: Optional[float] = None
    q50: Optional[float] = None
    q75: Optional[float] = None


class ColumnStatsResponse(BaseModel):
    """Response with stats for multiple columns"""
    dataset_id: str
    columns: List[ColumnStats]
    total_rows: int


class DistributionData(BaseModel):
    """Distribution data for a single column"""
    column: str
    column_type: str  # 'categorical' or 'continuous'
    # For categorical: list of {value, count} or {value, count, target_class}
    values: List[Dict[str, Any]]
    # For continuous: list of {bin_start, bin_end, count} or with target split
    bins: Optional[List[Dict[str, Any]]] = None


class FeatureGroupSummary(BaseModel):
    """Summary stats for a feature group"""
    prefix: str
    column_count: int
    categorical_count: int
    continuous_count: int
    avg_null_pct: float
    columns: List[ColumnStats]
