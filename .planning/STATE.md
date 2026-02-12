# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2025-02-11)

**Core value:** Researchers can go from raw health survey data to a fully tracked, reproducible ML experiment (EDA → preprocessing → training → feature analysis) in a single session, with every parameter and result stored in MLflow
**Current focus:** Phase 2 - Exploratory Data Analysis

## Current Position

Phase: 2 of 7 (Exploratory Data Analysis)
Plan: 2 of 5 in phase (02-01, 02-02 complete)
Status: Phase 2 in progress - frontend EDA interface complete
Last activity: 2026-02-12 — Completed 02-02-PLAN.md (Frontend EDA Interface)

Progress: [██████░░░░] 6 of 24 plans complete (25%)

## Performance Metrics

**Velocity:**
- Total plans completed: 6
- Average duration: 8 min
- Total execution time: 0.95 hours

**By Phase:**

| Phase | Plans | Total | Avg/Plan |
|-------|-------|-------|----------|
| 01-foundation-infrastructure | 4/4 | 37 min | 9 min |
| 02-exploratory-data-analysis | 2/5 | 9 min | 5 min |

**Recent Trend:**
- Last 5 plans: 5min (01-03), 18min (01-04), 6min (02-01), 3min (02-02)
- Trend: Phase 2 frontend EDA showing fast iteration

*Updated after each plan completion*

## Accumulated Context

### Decisions

Decisions are logged in PROJECT.md Key Decisions table.
Recent decisions affecting current work:

- React + FastAPI over Streamlit: Need presentable demo quality + WebSocket support for real-time training updates
- SQLite over PostgreSQL for MLflow: Single-user research tool, zero setup, sufficient for experiment tracking
- Optuna over GridSearch: Bayesian optimization more efficient for HP tuning with good MLflow integration
- Tree-based models only (v1): Best performers on tabular data; covers XGBoost, LightGBM, RF, CatBoost
- WebSocket for training progress: Long-running Optuna trials need real-time feedback; polling too slow
- NULL threshold → feature groups (two-stage filtering): First filter high-null columns, then user picks feature groups
- **01-01**: Module-level singleton for DataService (shared cache), threadpool execution for pandas ops, category dtypes for memory optimization
- **01-02**: Vite proxy /api -> localhost:8000 for CORS-free dev, TanStack Query 5-min staleTime for infrequent data changes
- **01-02**: Type-only imports for verbatimModuleSyntax compliance, dark slate-800 sidebar for professional appearance
- **01-03**: Tags for metadata (dataset_hash, years, etc.) vs params for hyperparameters in MLflow - best practice separation
- **01-03**: WAL mode on SQLite for better concurrent access (Pitfall 2 mitigation)
- **01-03**: Log library versions (pandas, sklearn, numpy, python) for reproducibility (Pitfall 6 mitigation)
- **01-03**: Experiment naming: AX-{dataset_id[:8]} for short, unique identifiers
- **01-04**: Progressive disclosure pattern for 3-step data workflow (Load → Configure → Summary)
- **01-04**: DataPipelineContext for state persistence across navigation between pages
- **01-04**: Temporal split as default (train: 2017-2019, test: 2020+2023) for time-series integrity
- **01-04**: Split ratio validation (10-50%) to prevent invalid train/test configurations
- **02-01**: matplotlib Agg backend for headless rendering, plt.close() after every render to prevent memory leaks
- **02-01**: Kendall correlation rejected on datasets >10K rows (computational cost mitigation)
- **02-01**: Column type detection threshold: <20 unique values = categorical
- **02-01**: No-cache headers on all image endpoints to prevent stale PNG display
- **02-01**: DataService.get_state() method added to expose dataset configuration state
- **02-01**: Settings extra='ignore' to allow unused environment variables
- **02-02**: TanStack Query hooks use queryKey arrays with ALL parameters for proper cache invalidation
- **02-02**: Blob URLs cleaned up in useEffect return to prevent memory leaks
- **02-02**: Tabbed interface uses simple state-based rendering (avoided headlessui dependency)
- **02-02**: Class imbalance ratio with color-coded severity (green <1.5, amber <3, red >=3)
- **02-02**: Only active tab content rendered to avoid unnecessary API calls

### Pending Todos

1. **Enhance Missing Data tab with nullity heatmap, group filtering, and more columns** (ui) — Add `msno.heatmap()` view, feature group/column scoping, increase column limits for bar/heatmap

### Blockers/Concerns

**From Research:**
- Phase 4-5: Memory management strategy needed for 1.15M-row dataset operations (SHAP can consume 20-50GB on full dataset)
- Phase 5: WebSocket state management requires windowing strategy (unbounded metric streaming crashes browser)
- Phase 1: MLflow backend choice critical - SQLite bottlenecks beyond ~100 runs; consider PostgreSQL if planning extensive tuning

## Session Continuity

Last session: 2026-02-12
Stopped at: Completed 02-02-PLAN.md (Frontend EDA Interface)
Resume file: None

---
*State initialized: 2026-02-11*
*Last updated: 2026-02-12 after completing plan 02-02 (Frontend EDA Interface)*
