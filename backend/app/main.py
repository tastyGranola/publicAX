"""FastAPI application entry point"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import logging

from app.dependencies import settings, mlflow_service
from app.api import data, eda

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Create FastAPI app
app = FastAPI(
    title="AX Health ML Platform API",
    description="Backend API for ML experiment tracking on Korea Community Health Survey data",
    version="0.1.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(
    data.router,
    prefix="/api/data",
    tags=["Data Pipeline"]
)

app.include_router(
    eda.router,
    prefix="/api/eda",
    tags=["Exploratory Data Analysis"]
)


@app.on_event("startup")
async def startup_event():
    """Initialize services on startup"""
    logger.info("AX Health ML Platform API started")
    logger.info(f"Data path: {settings.DATA_PATH}")
    logger.info(f"MLflow tracking URI: {settings.MLFLOW_TRACKING_URI}")

    # Initialize MLflow
    mlflow_service.initialize()
    logger.info("MLflow initialized")


@app.get("/")
async def root():
    """Root endpoint - health check"""
    return {
        "status": "ok",
        "name": "AX Health ML Platform API",
        "version": "0.1.0"
    }


@app.get("/api/mlflow/health")
async def mlflow_health():
    """Check MLflow tracking server health"""
    try:
        # Test if MLflow is accessible by checking if service is initialized
        if mlflow_service._initialized:
            return {
                "status": "healthy",
                "tracking_uri": settings.MLFLOW_TRACKING_URI,
                "artifact_root": settings.MLFLOW_ARTIFACT_ROOT
            }
        else:
            return {
                "status": "not_initialized",
                "tracking_uri": settings.MLFLOW_TRACKING_URI
            }
    except Exception as e:
        logger.error(f"MLflow health check failed: {e}")
        return {
            "status": "error",
            "error": str(e)
        }
