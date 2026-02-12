# Roadmap: AX Health ML Platform

## Overview

This roadmap takes the AX Health ML Platform from zero to a production-ready experiment tracking system for Korea Community Health Survey data. We build foundation-first (data pipeline + MLflow), establish the ML workflow incrementally (EDA → preprocessing → training → optimization), add explainability (SHAP + feature importance), and polish for stakeholder presentations. Each phase delivers a complete, verifiable capability that enables the next.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [x] **Phase 1: Foundation & Infrastructure** - Project scaffolding, data pipeline, MLflow initialization
- [ ] **Phase 2: Exploratory Data Analysis** - Interactive EDA dashboard with domain-specific visualizations
- [ ] **Phase 3: Preprocessing Pipeline** - Imputation, encoding, reproducibility tracking
- [ ] **Phase 4: Basic Training Pipeline** - Tree models with fixed hyperparameters and MLflow integration
- [ ] **Phase 5: Hyperparameter Optimization** - Optuna Bayesian tuning with real-time WebSocket streaming
- [ ] **Phase 6: Feature Importance & Explainability** - SHAP, permutation, and model-based importance comparison
- [ ] **Phase 7: Results Dashboard & Polish** - Experiment comparison, UI refinements, stakeholder readiness

## Phase Details

### Phase 1: Foundation & Infrastructure
**Goal**: Establish full-stack architecture with working data pipeline and experiment tracking foundation
**Depends on**: Nothing (first phase)
**Requirements**: DATA-01, DATA-02, DATA-03, DATA-04, DATA-05, DATA-06, DATA-07, DATA-08, TRACK-01, TRACK-02, API-01, API-03, API-04, UI-01
**Success Criteria** (what must be TRUE):
  1. User can load the 1.15M-row CSV dataset and see column metadata (count, types, year distribution)
  2. User can select year subset (2017-2023) and see updated row count without memory overflow
  3. User can configure target variable, NULL threshold, feature groups, and train/test split from the UI
  4. MLflow tracks experiments with SQLite backend and stores dataset hash + configuration for reproducibility
  5. FastAPI backend handles full dataset operations without blocking and returns responses within 5 seconds
**Plans**: 4 plans

Plans:
- [x] 01-01-PLAN.md -- Backend foundation: FastAPI skeleton, DataService, data API endpoints (10min)
- [x] 01-02-PLAN.md -- Frontend foundation: React + Vite + TailwindCSS, routing, layout, API client (3min)
- [x] 01-03-PLAN.md -- MLflow integration: experiment tracking, dataset hash, background tasks (5min)
- [x] 01-04-PLAN.md -- Data configuration UI: year selection, config panel, dataset summary, integration (18min)

### Phase 2: Exploratory Data Analysis
**Goal**: Enable interactive EDA with domain-specific visualizations for health survey data
**Depends on**: Phase 1
**Requirements**: EDA-01, EDA-02, EDA-03, EDA-04, EDA-05, EDA-06, EDA-07, UI-02
**Success Criteria** (what must be TRUE):
  1. User can view NULL proportion per column as sortable table and bar chart to identify data quality issues
  2. User can view target variable distribution and class imbalance ratio to inform preprocessing decisions
  3. User can select any column and see the appropriate plot type (categorical: grouped/stacked bars; continuous: box/violin/histogram) rendered automatically
  4. User can view correlation heatmap with threshold filtering to identify multicollinear features
  5. User can select feature groups by column prefix (dia_*, cob_*, ara_*) and see group-level analysis
**Plans**: 3 plans

Plans:
- [ ] 02-01-PLAN.md -- Backend EDA service: VisualizationService, EDA API endpoints, request/response models
- [ ] 02-02-PLAN.md -- Frontend EDA page: tabbed layout, hooks, Missing Data tab, Distributions tab
- [ ] 02-03-PLAN.md -- Frontend Correlations tab, Feature Groups tab, end-to-end verification

### Phase 3: Preprocessing Pipeline
**Goal**: Provide configurable preprocessing with reproducibility tracking
**Depends on**: Phase 2
**Requirements**: PREP-01, PREP-02, PREP-03, PREP-04
**Success Criteria** (what must be TRUE):
  1. User can select imputation strategy (Mean, Median, Mode, KNN, MICE) and see it applied to training data
  2. System applies preprocessing consistently to test data using parameters fitted on training data
  3. User can select encoding method (one-hot or label encoding) for categorical variables
  4. All preprocessing parameters (imputation, encoding, splits) are logged to MLflow and retrievable for reproducing experiments
**Plans**: TBD

Plans:
- [ ] 03-01: [Plan during planning phase]

### Phase 4: Basic Training Pipeline
**Goal**: Train tree-based models with fixed hyperparameters and track all metrics in MLflow
**Depends on**: Phase 3
**Requirements**: TRAIN-01, TRAIN-02, TRAIN-03, TRAIN-04, TRAIN-05, TRAIN-06, TRAIN-07, UI-03
**Success Criteria** (what must be TRUE):
  1. User can select one or more models (XGBoost, LightGBM, Random Forest, CatBoost) and train with default hyperparameters
  2. User sees Accuracy, Precision, Recall, F1, AUC-ROC, AUC-PR for each trained model
  3. User can view confusion matrix, ROC curve, and Precision-Recall curve for each model
  4. User can enable class imbalance handling (class_weight or SMOTE) and see impact on metrics
  5. All training parameters, metrics, curves, and model artifacts are logged to MLflow and retrievable
**Plans**: TBD

Plans:
- [ ] 04-01: [Plan during planning phase]

### Phase 5: Hyperparameter Optimization
**Goal**: Enable Bayesian hyperparameter tuning with real-time progress streaming
**Depends on**: Phase 4
**Requirements**: HPT-01, HPT-02, HPT-03, HPT-04, HPT-05, HPT-06, API-02
**Success Criteria** (what must be TRUE):
  1. User can launch Optuna Bayesian HP tuning for selected model(s) with configurable trial count and optimization metric
  2. User sees real-time training progress via WebSocket (trial number, current score, best score so far) without page refresh
  3. Each Optuna trial appears as a nested MLflow run with parameters and metrics logged
  4. User can view Optuna visualizations (optimization history, parameter importance, parallel coordinates) after tuning completes
  5. Best model from tuning is saved as MLflow artifact and available for later use
  6. WebSocket connection handles reconnection gracefully without losing progress or creating duplicate subscriptions
**Plans**: TBD

Plans:
- [ ] 05-01: [Plan during planning phase]

### Phase 6: Feature Importance & Explainability
**Goal**: Provide multiple feature importance methods with automated comparison
**Depends on**: Phase 5
**Requirements**: FEAT-01, FEAT-02, FEAT-03, FEAT-04, FEAT-05
**Success Criteria** (what must be TRUE):
  1. User can view model-based feature importance (gain/split) as bar chart for any trained model
  2. User can view correlation-based feature ranking (point-biserial for binary target) to identify linear relationships
  3. User can view SHAP summary plot and bar plot computed on sampled data (10K-50K rows) without memory overflow
  4. User can view permutation importance results showing features' predictive contribution
  5. All feature importance artifacts (plots, CSVs, SHAP objects) are logged to MLflow and downloadable
**Plans**: TBD

Plans:
- [ ] 06-01: [Plan during planning phase]

### Phase 7: Results Dashboard & Polish
**Goal**: Enable experiment comparison and polish UI for stakeholder presentations
**Depends on**: Phase 6
**Requirements**: TRACK-03, TRACK-04, UI-04, UI-05
**Success Criteria** (what must be TRUE):
  1. User can view list of all experiments with metrics, parameters, and status in sortable/filterable table
  2. User can select multiple experiments and compare metrics side-by-side in unified view
  3. User can view and download artifacts (models, plots, CSVs) from any experiment
  4. UI is polished with consistent styling, loading states, error messages, and progress indicators suitable for stakeholder demos
  5. Long-running operations show clear progress indication and estimated time remaining
**Plans**: TBD

Plans:
- [ ] 07-01: [Plan during planning phase]

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4 → 5 → 6 → 7

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation & Infrastructure | 4/4 | ✓ Complete | 2026-02-12 |
| 2. Exploratory Data Analysis | 0/3 | Planning complete | - |
| 3. Preprocessing Pipeline | 0/? | Not started | - |
| 4. Basic Training Pipeline | 0/? | Not started | - |
| 5. Hyperparameter Optimization | 0/? | Not started | - |
| 6. Feature Importance & Explainability | 0/? | Not started | - |
| 7. Results Dashboard & Polish | 0/? | Not started | - |

---
*Roadmap created: 2026-02-11*
*Last updated: 2026-02-12 after Phase 2 planning complete (3 plans created)*
