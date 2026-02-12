"""Shared dependencies for FastAPI application"""

from pathlib import Path

from app.config import Settings
from app.core.data_service import DataService
from app.core.mlflow_service import MLflowService
from app.core.codebook_service import CodebookService
from app.core.visualization_service import VisualizationService

# Initialize settings and services
settings = Settings()
data_service = DataService(settings.DATA_PATH)
mlflow_service = MLflowService(
    tracking_uri=settings.MLFLOW_TRACKING_URI,
    artifact_root=settings.MLFLOW_ARTIFACT_ROOT
)

# Initialize codebook service
codebook_path = str(Path(settings.DATA_PATH).parent / "location_codebook_v2.12.xlsx")
codebook_service = CodebookService(codebook_path)
codebook_service.load()

# Initialize visualization service
viz_service = VisualizationService()
