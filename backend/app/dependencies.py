"""Shared dependencies for FastAPI application"""

from app.config import Settings
from app.core.data_service import DataService
from app.core.mlflow_service import MLflowService

# Initialize settings and services
settings = Settings()
data_service = DataService(settings.DATA_PATH)
mlflow_service = MLflowService(
    tracking_uri=settings.MLFLOW_TRACKING_URI,
    artifact_root=settings.MLFLOW_ARTIFACT_ROOT
)
