"""Application configuration using pydantic-settings"""

from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List


class Settings(BaseSettings):
    """Application settings loaded from environment variables and .env file"""

    # Data configuration
    DATA_PATH: str = "/Users/insilicogen/과제/AX/data/location_2017-2023_integrated_unified_v0.3.csv"

    # MLflow configuration
    MLFLOW_TRACKING_URI: str = "sqlite:///mlflow.db"
    MLFLOW_ARTIFACT_ROOT: str = "./mlruns"

    # CORS configuration
    CORS_ORIGINS: List[str] = ["http://localhost:5173"]

    # Data preview limits
    MAX_ROWS_PREVIEW: int = 100

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")
