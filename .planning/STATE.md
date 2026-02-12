# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2025-02-11)

**Core value:** Researchers can go from raw health survey data to a fully tracked, reproducible ML experiment (EDA → preprocessing → training → feature analysis) in a single session, with every parameter and result stored in MLflow
**Current focus:** Phase 1 - Foundation & Infrastructure

## Current Position

Phase: 1 of 7 (Foundation & Infrastructure)
Plan: 4 of 4 in phase (01-01, 01-02, 01-03, 01-04 complete)
Status: Phase 1 complete - ready for Phase 2
Last activity: 2026-02-12 — Completed 01-04-PLAN.md (Data Pipeline Dashboard)

Progress: [████░░░░░░] 4 of 24 plans complete (17%)

## Performance Metrics

**Velocity:**
- Total plans completed: 4
- Average duration: 9 min
- Total execution time: 0.62 hours

**By Phase:**

| Phase | Plans | Total | Avg/Plan |
|-------|-------|-------|----------|
| 01-foundation-infrastructure | 4/4 | 37 min | 9 min |

**Recent Trend:**
- Last 5 plans: 10min (01-01), 3min (01-02), 5min (01-03), 18min (01-04)
- Trend: Phase 1 complete, averaging 9 minutes per plan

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

### Pending Todos

1. **Show target distribution per train/test split** (ui) — after split config, show train vs test target distributions separately
2. **Map variable names to Korean labels from codebook** (ui) — use `data/location_codebook_v2.11.xlsx` to display `변수설명` instead of raw var names, and replace prefix groups with `자료유형1(1depth)`/`자료유형2(2depth)` categories
3. **Feature group distribution plots with pagination** (ui) — click feature group to see distribution plots for each feature, 20 per page with pagination
4. **Missingno null visualization with yearly breakdown** (ui) — replace simple null bars with missingno matrix/bar/heatmap plots, add Overall vs per-year toggle

### Blockers/Concerns

**From Research:**
- Phase 4-5: Memory management strategy needed for 1.15M-row dataset operations (SHAP can consume 20-50GB on full dataset)
- Phase 5: WebSocket state management requires windowing strategy (unbounded metric streaming crashes browser)
- Phase 1: MLflow backend choice critical - SQLite bottlenecks beyond ~100 runs; consider PostgreSQL if planning extensive tuning

## Session Continuity

Last session: 2026-02-12
Stopped at: Completed 01-04-PLAN.md (Data Pipeline Dashboard) — Phase 1 complete
Resume file: None

---
*State initialized: 2026-02-11*
*Last updated: 2026-02-12 after completing plan 01-04 (Phase 1 complete)*
