"""Data pipeline API endpoints"""

import logging
from typing import Dict

from fastapi import APIRouter, HTTPException
from fastapi.concurrency import run_in_threadpool

from app.dependencies import data_service
from app.models.requests import DataLoadRequest, DataConfigRequest
from app.models.responses import (
    DataLoadResponse,
    DataConfigResponse,
    DataSummaryResponse,
    ErrorResponse
)

logger = logging.getLogger(__name__)

router = APIRouter()


@router.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy"}


@router.post("/load", response_model=DataLoadResponse)
async def load_dataset(request: DataLoadRequest):
    """
    Load dataset by years.

    This is a CPU-bound pandas operation, so we run it in a threadpool
    to avoid blocking the event loop.
    """
    try:
        # Run pandas operation in threadpool
        dataset_id = await run_in_threadpool(data_service.load_dataset, request.years)

        # Get dataset for metadata
        df = await run_in_threadpool(data_service.get_dataset, dataset_id)

        # Compute year distribution
        year_dist = df['examin_year'].value_counts().to_dict()

        # Compute dtype summary
        dtype_counts = {
            "int": len(df.select_dtypes(include=['int', 'int64', 'int32']).columns),
            "float": len(df.select_dtypes(include=['float', 'float64', 'float32']).columns),
            "object": len(df.select_dtypes(include=['object', 'category']).columns)
        }

        return DataLoadResponse(
            dataset_id=dataset_id,
            rows=len(df),
            columns=len(df.columns),
            years=request.years,
            year_distribution=year_dist,
            column_names=df.columns.tolist(),
            dtype_summary=dtype_counts
        )

    except FileNotFoundError as e:
        logger.error(f"Data file not found: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    except ValueError as e:
        logger.error(f"Invalid request: {e}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.exception("Unexpected error loading dataset")
        raise HTTPException(status_code=500, detail=f"Unexpected error: {str(e)}")


@router.post("/{dataset_id}/configure", response_model=DataConfigResponse)
async def configure_dataset(dataset_id: str, request: DataConfigRequest):
    """
    Configure dataset: apply NULL threshold, feature group selection, split config.

    This is a CPU-bound pandas operation.
    """
    try:
        # Build split config dict
        split_config = {
            "ratio": request.split_ratio,
            "seed": request.random_seed,
            "temporal_train_years": request.temporal_train_years,
            "temporal_test_years": request.temporal_test_years
        }

        # Run configuration in threadpool
        result = await run_in_threadpool(
            data_service.configure_dataset,
            dataset_id,
            request.target_column,
            request.null_threshold,
            request.feature_groups,
            request.split_type,
            split_config
        )

        return DataConfigResponse(**result)

    except ValueError as e:
        logger.error(f"Configuration error: {e}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.exception("Unexpected error configuring dataset")
        raise HTTPException(status_code=500, detail=f"Unexpected error: {str(e)}")


@router.get("/{dataset_id}/summary", response_model=DataSummaryResponse)
async def get_dataset_summary(dataset_id: str):
    """
    Get comprehensive dataset summary.
    """
    try:
        summary = await run_in_threadpool(data_service.get_summary, dataset_id)
        return DataSummaryResponse(**summary)

    except ValueError as e:
        logger.error(f"Dataset not found: {e}")
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        logger.exception("Unexpected error getting summary")
        raise HTTPException(status_code=500, detail=f"Unexpected error: {str(e)}")


@router.get("/{dataset_id}/prefixes")
async def get_column_prefixes(dataset_id: str) -> Dict[str, int]:
    """
    Get column prefixes and counts for feature group selection.
    """
    try:
        prefixes = await run_in_threadpool(data_service.get_column_prefixes, dataset_id)
        return prefixes

    except ValueError as e:
        logger.error(f"Dataset not found: {e}")
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        logger.exception("Unexpected error getting prefixes")
        raise HTTPException(status_code=500, detail=f"Unexpected error: {str(e)}")
