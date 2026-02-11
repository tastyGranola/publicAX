# AX Health ML Platform

## What This Is

A full-stack ML experiment platform for Korea Community Health Survey (지역사회건강조사) data. Researchers load a ~1.15M-row, 663-column dataset, subset it by year, run interactive EDA, train tree-based classification models with Optuna hyperparameter tuning, and extract feature importance — all tracked through MLflow. The React frontend is a presentable demo for stakeholder presentations with real-time training progress via WebSocket.

## Core Value

Researchers can go from raw health survey data to a fully tracked, reproducible ML experiment (EDA → preprocessing → training → feature analysis) in a single session, with every parameter and result stored in MLflow.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] Load CSV dataset and subset by year(s) (2017, 2018, 2019, 2020, 2023)
- [ ] Configurable target variable selection (default: `dia_04z1`, binary classification)
- [ ] NULL proportion analysis per column with configurable drop threshold
- [ ] Feature group selection (columns grouped by prefix: `dia_*`, `cob_*`, `ara_*`, etc.)
- [ ] Auto-detect categorical vs continuous variables for appropriate plot types
- [ ] Categorical-vs-target plots (grouped bar, stacked bar, mosaic)
- [ ] Continuous-vs-target plots (box, violin, histogram overlay by class)
- [ ] Correlation heatmap with threshold filtering
- [ ] Built-in imputation (mean, median, mode, KNN, iterative/MICE)
- [ ] Train XGBoost, LightGBM, Random Forest, CatBoost models
- [ ] Optuna Bayesian hyperparameter tuning with trial logging
- [ ] WebSocket real-time training progress to frontend
- [ ] Feature importance extraction (model-based gain/split, correlation, permutation, SHAP, mutual information)
- [ ] MLflow experiment tracking with SQLite backend
- [ ] Dataset hash + config stored per experiment for reproducibility
- [ ] Year-based temporal train/test splitting (e.g., train 2017-2019, test 2020)
- [ ] React frontend with EDA, Training, and Results dashboards
- [ ] FastAPI backend orchestrating all ML operations

### Out of Scope

- Deep learning / neural network models — tree-based models are optimal for this tabular data
- Multi-user authentication — internal research tool, single-user sufficient
- Cloud deployment — local-only for data security
- Real-time inference API — this is an experiment platform, not a prediction service
- Automated retraining / CI-CD for ML — manual experiment workflow
- Mobile support — desktop-only presentable demo
- Time-series forecasting across years — cross-sectional classification only

## Context

- **Dataset**: Korea Community Health Survey (지역사회건강조사) integrated data, 2017-2023
  - 1,146,841 rows, 663 columns
  - `examin_year` column: 2017, 2018, 2019, 2020, 2023 (no 2021-2022)
  - Column naming convention: prefix-based groups (e.g., `dia_*` = diabetes, `cob_*`, `cof_*`, `ara_*`)
  - Target `dia_04z1` is binary classification (diagnosed vs not diagnosed)
- **Existing work**: Ad-hoc Jupyter notebooks for EDA, imputation experiments, and preliminary MLflow/Optuna exploration (`mlflow_optuna_evaluate.ipynb`, `examine_empty_values.ipynb`, etc.)
- **Team**: Insilicogen AX Healthcare project researchers
- **Purpose**: Stakeholder-presentable demo showing reproducible ML workflow for health outcome prediction
- **Prior art**: The team has `requirements.txt` with existing Python dependencies and a `.venv` environment

## Constraints

- **Data security**: Dataset must remain on local filesystem, no cloud uploads
- **Tech stack**: React + TypeScript (frontend), FastAPI + Python 3.10+ (backend), MLflow + SQLite, Optuna
- **Memory**: Must handle full dataset (~2-4 GB) without overflow; chunked loading where needed
- **Presentation quality**: UI must be polished enough for stakeholder demos (not just functional)
- **Single dataset**: Platform designed around this specific CSV structure, though target variable is configurable

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| React + FastAPI over Streamlit | Need presentable demo quality + WebSocket support; Streamlit too limited for real-time updates | — Pending |
| SQLite over PostgreSQL for MLflow | Single-user research tool, zero setup, sufficient for experiment tracking | — Pending |
| Optuna over GridSearch | Bayesian optimization is more efficient for HP tuning; good MLflow integration | — Pending |
| Tree-based models only (v1) | Best performers on tabular data with missing values; covers XGBoost, LightGBM, RF, CatBoost | — Pending |
| Dataset hash + config (not full snapshot) | Full dataset snapshots are too large; hash + config enables reproducibility without storage bloat | — Pending |
| WebSocket for training progress | Long-running Optuna trials need real-time feedback; polling too slow for good UX | — Pending |
| NULL threshold → feature groups (two-stage filtering) | First filter high-null columns, then let user pick feature groups — balances automation with control | — Pending |

---
*Last updated: 2025-02-11 after initialization*
