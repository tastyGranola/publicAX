# Requirements: AX Health ML Platform

**Defined:** 2025-02-11
**Core Value:** Researchers can go from raw health survey data to a fully tracked, reproducible ML experiment in a single session

## v1 Requirements

Requirements for initial release. Each maps to roadmap phases.

### Data Pipeline

- [ ] **DATA-01**: User can load the CSV dataset and see column list with types
- [ ] **DATA-02**: User can select one or more years (2017, 2018, 2019, 2020, 2023) to subset data
- [ ] **DATA-03**: User can select target variable from available columns (default: `dia_04z1`)
- [ ] **DATA-04**: User can set NULL% threshold to drop columns exceeding it
- [ ] **DATA-05**: User can select feature groups by column prefix (e.g., `dia_*`, `cob_*`, `ara_*`)
- [ ] **DATA-06**: User sees dataset summary after subsetting (row count, column count, year distribution)
- [ ] **DATA-07**: User can configure temporal train/test split (e.g., train on 2017-2019, test on 2020)
- [ ] **DATA-08**: User can configure random train/test split with stratification (default ratio 0.2)

### EDA

- [ ] **EDA-01**: User can view NULL proportion per column as sortable table and bar chart
- [ ] **EDA-02**: User can view target variable distribution (bar chart) and class imbalance ratio
- [ ] **EDA-03**: System auto-detects column type (categorical vs continuous) based on dtype and unique count
- [ ] **EDA-04**: User can view categorical-vs-target plots (grouped bar charts, stacked bar charts)
- [ ] **EDA-05**: User can view continuous-vs-target plots (box plots, violin plots, histogram overlays by class)
- [ ] **EDA-06**: User can view correlation heatmap for continuous variables with threshold filter
- [ ] **EDA-07**: User can select any column and see the appropriate plot type rendered automatically

### Preprocessing

- [ ] **PREP-01**: User can select imputation strategy per experiment (Mean, Median, Mode, KNN, MICE)
- [ ] **PREP-02**: System applies selected imputation to training data and transforms test data consistently
- [ ] **PREP-03**: User can select encoding method for categorical variables (one-hot or label encoding)
- [ ] **PREP-04**: All preprocessing parameters are logged to MLflow for reproducibility

### Training

- [ ] **TRAIN-01**: User can select one or more models to train (XGBoost, LightGBM, Random Forest, CatBoost)
- [ ] **TRAIN-02**: User can run baseline training with default hyperparameters
- [ ] **TRAIN-03**: System computes and displays Accuracy, Precision, Recall, F1, AUC-ROC, AUC-PR per model
- [ ] **TRAIN-04**: System generates and logs confusion matrix per model
- [ ] **TRAIN-05**: System generates and logs ROC curve and Precision-Recall curve per model
- [ ] **TRAIN-06**: User can enable class imbalance handling (class_weight or SMOTE)
- [ ] **TRAIN-07**: All training parameters, metrics, and model artifacts are logged to MLflow

### Hyperparameter Tuning

- [ ] **HPT-01**: User can launch Optuna Bayesian HP tuning for selected model(s)
- [ ] **HPT-02**: User can configure number of trials (default: 100) and optimization metric
- [ ] **HPT-03**: Each Optuna trial is logged as a nested MLflow run with parameters and metrics
- [ ] **HPT-04**: User sees real-time training progress via WebSocket (trial number, current score, best score)
- [ ] **HPT-05**: User can view Optuna visualizations (optimization history, parameter importance, parallel coordinates)
- [ ] **HPT-06**: Best model from tuning is saved as MLflow artifact

### Feature Importance

- [ ] **FEAT-01**: User can view model-based feature importance (gain/split) as bar chart
- [ ] **FEAT-02**: User can view correlation-based feature ranking (point-biserial for binary target)
- [ ] **FEAT-03**: User can view SHAP summary plot and bar plot (computed on sampled data for performance)
- [ ] **FEAT-04**: User can view permutation importance results
- [ ] **FEAT-05**: All feature importance artifacts (plots, CSVs) are logged to MLflow

### Experiment Tracking

- [ ] **TRACK-01**: MLflow tracks all experiments with SQLite backend and local artifact store
- [ ] **TRACK-02**: Each experiment stores dataset hash + configuration (years, NULL threshold, imputation, encoding, split)
- [ ] **TRACK-03**: User can view list of all experiments with metrics in the UI
- [ ] **TRACK-04**: User can compare metrics across selected experiments side-by-side

### Frontend

- [ ] **UI-01**: React + TypeScript frontend with EDA, Training, and Results dashboard pages
- [ ] **UI-02**: EDA dashboard with interactive NULL analysis, distribution plots, and correlation heatmap
- [ ] **UI-03**: Training dashboard with model selection, configuration, and real-time progress
- [ ] **UI-04**: Results dashboard with experiment list, metrics comparison, and artifact viewer
- [ ] **UI-05**: Presentable demo quality UI suitable for stakeholder presentations

### Backend

- [ ] **API-01**: FastAPI backend with data, EDA, training, and results API routers
- [ ] **API-02**: WebSocket endpoint for streaming real-time training/tuning progress
- [ ] **API-03**: Backend handles full dataset (~1.15M rows) without memory overflow
- [ ] **API-04**: Background task execution for long-running training operations (non-blocking)

## v2 Requirements

Deferred to future release. Tracked but not in current roadmap.

### Advanced EDA

- **EDA-V2-01**: Per-year EDA comparison (side-by-side visualizations across years)
- **EDA-V2-02**: Mutual information scores between features and target

### Advanced Feature Importance

- **FEAT-V2-01**: SHAP dependence plots for individual features
- **FEAT-V2-02**: Combined feature ranking aggregating all methods into unified table
- **FEAT-V2-03**: Feature importance CSV download from UI

### Advanced Tracking

- **TRACK-V2-01**: MLflow model registry with versioning
- **TRACK-V2-02**: Artifact download from UI (model files, plots)
- **TRACK-V2-03**: PostgreSQL migration for MLflow backend (scalability)

### Advanced Training

- **TRAIN-V2-01**: Feature scaling options (StandardScaler, MinMaxScaler)
- **TRAIN-V2-02**: Optuna pruning (MedianPruner, HyperbandPruner)
- **TRAIN-V2-03**: Training job cancellation from UI

### UI Polish

- **UI-V2-01**: Plot export as PNG/SVG from frontend
- **UI-V2-02**: Experiment annotation / notes
- **UI-V2-03**: Cross-year model performance comparison view

## Out of Scope

| Feature | Reason |
|---------|--------|
| Deep learning / neural networks | Tree-based models optimal for tabular data; unnecessary complexity |
| Multi-user authentication | Internal single-user research tool |
| Cloud deployment | Data security constraint — dataset must stay local |
| Real-time inference / prediction API | Experiment platform, not serving infrastructure |
| Auto-ML / automated pipeline | Using Optuna directly; not replacing it |
| Jupyter notebook integration | Scope creep; users have external notebooks |
| Model serving / deployment | Different product category; export models for external use |
| Data labeling / annotation | Assume labeled survey data exists |
| Mobile responsive UI | Desktop-only for stakeholder demos |
| Distributed training | Single-machine sufficient for tree-based models |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| DATA-01 | Phase 1 | Pending |
| DATA-02 | Phase 1 | Pending |
| DATA-03 | Phase 1 | Pending |
| DATA-04 | Phase 1 | Pending |
| DATA-05 | Phase 1 | Pending |
| DATA-06 | Phase 1 | Pending |
| DATA-07 | Phase 1 | Pending |
| DATA-08 | Phase 1 | Pending |
| EDA-01 | Phase 2 | Pending |
| EDA-02 | Phase 2 | Pending |
| EDA-03 | Phase 2 | Pending |
| EDA-04 | Phase 2 | Pending |
| EDA-05 | Phase 2 | Pending |
| EDA-06 | Phase 2 | Pending |
| EDA-07 | Phase 2 | Pending |
| PREP-01 | Phase 3 | Pending |
| PREP-02 | Phase 3 | Pending |
| PREP-03 | Phase 3 | Pending |
| PREP-04 | Phase 3 | Pending |
| TRAIN-01 | Phase 4 | Pending |
| TRAIN-02 | Phase 4 | Pending |
| TRAIN-03 | Phase 4 | Pending |
| TRAIN-04 | Phase 4 | Pending |
| TRAIN-05 | Phase 4 | Pending |
| TRAIN-06 | Phase 4 | Pending |
| TRAIN-07 | Phase 4 | Pending |
| HPT-01 | Phase 5 | Pending |
| HPT-02 | Phase 5 | Pending |
| HPT-03 | Phase 5 | Pending |
| HPT-04 | Phase 5 | Pending |
| HPT-05 | Phase 5 | Pending |
| HPT-06 | Phase 5 | Pending |
| FEAT-01 | Phase 6 | Pending |
| FEAT-02 | Phase 6 | Pending |
| FEAT-03 | Phase 6 | Pending |
| FEAT-04 | Phase 6 | Pending |
| FEAT-05 | Phase 6 | Pending |
| TRACK-01 | Phase 1 | Pending |
| TRACK-02 | Phase 1 | Pending |
| TRACK-03 | Phase 7 | Pending |
| TRACK-04 | Phase 7 | Pending |
| UI-01 | Phase 1 | Pending |
| UI-02 | Phase 2 | Pending |
| UI-03 | Phase 4 | Pending |
| UI-04 | Phase 7 | Pending |
| UI-05 | Phase 7 | Pending |
| API-01 | Phase 1 | Pending |
| API-02 | Phase 5 | Pending |
| API-03 | Phase 1 | Pending |
| API-04 | Phase 1 | Pending |

**Coverage:**
- v1 requirements: 48 total
- Mapped to phases: 48
- Unmapped: 0

**Coverage validation:** ✓ All 48 v1 requirements mapped to phases

---
*Requirements defined: 2025-02-11*
*Last updated: 2026-02-11 after roadmap creation*
