"""Shared dependencies for FastAPI application"""

from app.config import Settings
from app.core.data_service import DataService

# Initialize settings and data service
settings = Settings()
data_service = DataService(settings.DATA_PATH)
