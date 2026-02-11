"""MLflow service for experiment tracking and artifact management"""

import sys
import sqlite3
import logging
from typing import Dict, Optional

import mlflow
import pandas
import sklearn
import numpy

logger = logging.getLogger(__name__)


class MLflowService:
    """Service for MLflow experiment tracking and run management"""

    def __init__(self, tracking_uri: str, artifact_root: str):
        """
        Initialize MLflow service.

        Args:
            tracking_uri: MLflow tracking URI (e.g., sqlite:///mlflow.db)
            artifact_root: Root directory for artifact storage
        """
        self._tracking_uri = tracking_uri
        self._artifact_root = artifact_root
        self._initialized = False

    def initialize(self):
        """Initialize MLflow with SQLite backend and WAL mode."""
        mlflow.set_tracking_uri(self._tracking_uri)

        # Enable WAL mode on SQLite for better concurrent access (Pitfall 2)
        if "sqlite" in self._tracking_uri:
            db_path = self._tracking_uri.replace("sqlite:///", "")
            try:
                conn = sqlite3.connect(db_path)
                conn.execute("PRAGMA journal_mode=WAL")
                conn.close()
                logger.info(f"SQLite WAL mode enabled for {db_path}")
            except Exception as e:
                logger.warning(f"Could not enable WAL mode: {e}")

        self._initialized = True
        logger.info(f"MLflow initialized with tracking URI: {self._tracking_uri}")

    def create_experiment(self, name: str, tags: Dict[str, str] = None) -> str:
        """
        Create or get existing MLflow experiment.

        Args:
            name: Experiment name
            tags: Optional experiment tags

        Returns:
            experiment_id: MLflow experiment ID
        """
        if not self._initialized:
            raise RuntimeError("MLflowService not initialized. Call initialize() first.")

        experiment = mlflow.get_experiment_by_name(name)
        if experiment:
            logger.info(f"Using existing experiment: {name} (ID: {experiment.experiment_id})")
            return experiment.experiment_id

        experiment_id = mlflow.create_experiment(
            name=name,
            artifact_location=self._artifact_root,
            tags=tags or {}
        )
        logger.info(f"Created new experiment: {name} (ID: {experiment_id})")
        return experiment_id

    def log_dataset_config(self, experiment_id: str, config: dict) -> str:
        """
        Log dataset configuration as an MLflow run.

        Args:
            experiment_id: MLflow experiment ID
            config: Dataset configuration dict with keys:
                - dataset_hash: SHA256 hash of dataset configuration
                - years: List of years included
                - target_column: Target variable name
                - null_threshold: NULL filtering threshold
                - feature_groups: Selected feature groups (optional)
                - split_type: Train/test split type
                - split_config: Split configuration dict
                - rows: Dataset row count
                - columns: Dataset column count

        Returns:
            run_id: MLflow run ID
        """
        if not self._initialized:
            raise RuntimeError("MLflowService not initialized. Call initialize() first.")

        mlflow.set_experiment(experiment_id=experiment_id)

        with mlflow.start_run(run_name="dataset_config") as run:
            # Tags for dataset metadata (use tags for metadata, params for hyperparameters)
            mlflow.set_tag("dataset_hash", config.get("dataset_hash", ""))
            mlflow.set_tag("years", str(config.get("years", [])))
            mlflow.set_tag("target_column", config.get("target_column", ""))
            mlflow.set_tag("null_threshold", str(config.get("null_threshold", "")))
            mlflow.set_tag("feature_groups", str(config.get("feature_groups", [])))
            mlflow.set_tag("split_type", config.get("split_type", ""))
            mlflow.set_tag("split_config", str(config.get("split_config", {})))
            mlflow.set_tag("run_type", "dataset_configuration")

            # Log library versions for reproducibility (Pitfall 6)
            mlflow.set_tag("pandas_version", pandas.__version__)
            mlflow.set_tag("sklearn_version", sklearn.__version__)
            mlflow.set_tag("numpy_version", numpy.__version__)
            mlflow.set_tag("python_version", sys.version)

            # Log dataset stats as metrics
            mlflow.log_metrics({
                "dataset_rows": float(config.get("rows", 0)),
                "dataset_columns": float(config.get("columns", 0)),
            })

            logger.info(f"Logged dataset config to run {run.info.run_id} in experiment {experiment_id}")
            return run.info.run_id

    def get_experiment_runs(self, experiment_id: str) -> list:
        """
        Get all runs for an experiment.

        Args:
            experiment_id: MLflow experiment ID

        Returns:
            List of run data
        """
        if not self._initialized:
            raise RuntimeError("MLflowService not initialized. Call initialize() first.")

        runs = mlflow.search_runs(
            experiment_ids=[experiment_id],
            output_format="list"
        )
        return runs

    def get_run(self, run_id: str) -> dict:
        """
        Get a specific run's details.

        Args:
            run_id: MLflow run ID

        Returns:
            Dict with run information
        """
        if not self._initialized:
            raise RuntimeError("MLflowService not initialized. Call initialize() first.")

        run = mlflow.get_run(run_id)
        return {
            "run_id": run.info.run_id,
            "status": run.info.status,
            "start_time": run.info.start_time,
            "end_time": run.info.end_time,
            "params": run.data.params,
            "metrics": run.data.metrics,
            "tags": run.data.tags
        }
