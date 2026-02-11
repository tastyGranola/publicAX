"""Request models for API endpoints"""

from pydantic import BaseModel, Field, field_validator
from typing import List, Optional, Literal


class DataLoadRequest(BaseModel):
    """Request model for loading dataset by years"""

    years: List[int] = Field(
        ...,
        min_length=1,
        description="List of years to load (2017, 2018, 2019, 2020, 2023)"
    )

    @field_validator('years')
    @classmethod
    def validate_years(cls, v: List[int]) -> List[int]:
        """Validate years are in the allowed set"""
        allowed_years = {2017, 2018, 2019, 2020, 2023}
        for year in v:
            if year not in allowed_years:
                raise ValueError(f"Year {year} not available. Must be one of {allowed_years}")
        return v


class DataConfigRequest(BaseModel):
    """Request model for configuring dataset preprocessing"""

    target_column: str = Field(
        default="dia_04z1",
        description="Target variable column name"
    )
    null_threshold: float = Field(
        default=0.5,
        ge=0.0,
        le=1.0,
        description="Drop columns with null proportion above this threshold"
    )
    feature_groups: Optional[List[str]] = Field(
        default=None,
        description="Column prefixes to include (e.g., ['dia_', 'cob_']). If None, include all."
    )
    split_type: Literal["temporal", "random"] = Field(
        default="random",
        description="Train/test split strategy"
    )
    split_ratio: float = Field(
        default=0.2,
        ge=0.1,
        le=0.5,
        description="Test set proportion (0.1-0.5)"
    )
    temporal_train_years: Optional[List[int]] = Field(
        default=None,
        description="Years for training set (temporal split only)"
    )
    temporal_test_years: Optional[List[int]] = Field(
        default=None,
        description="Years for test set (temporal split only)"
    )
    random_seed: int = Field(
        default=42,
        description="Random seed for reproducibility"
    )
