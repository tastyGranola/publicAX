# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2025-02-11)

**Core value:** Researchers can go from raw health survey data to a fully tracked, reproducible ML experiment (EDA → preprocessing → training → feature analysis) in a single session, with every parameter and result stored in MLflow
**Current focus:** Phase 1 - Foundation & Infrastructure

## Current Position

Phase: 1 of 7 (Foundation & Infrastructure)
Plan: 2 of 4 in phase (01-01, 01-02 complete)
Status: In progress
Last activity: 2026-02-11 — Completed 01-01-PLAN.md (Backend foundation)

Progress: [██░░░░░░░░] 2 of 24 plans complete (8%)

## Performance Metrics

**Velocity:**
- Total plans completed: 2
- Average duration: 7 min
- Total execution time: 0.23 hours

**By Phase:**

| Phase | Plans | Total | Avg/Plan |
|-------|-------|-------|----------|
| 01-foundation-infrastructure | 2/4 | 14 min | 7 min |

**Recent Trend:**
- Last 5 plans: 10min (01-01), 3min (01-02)
- Trend: Backend tasks take longer than frontend scaffolding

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

### Pending Todos

None yet.

### Blockers/Concerns

**From Research:**
- Phase 4-5: Memory management strategy needed for 1.15M-row dataset operations (SHAP can consume 20-50GB on full dataset)
- Phase 5: WebSocket state management requires windowing strategy (unbounded metric streaming crashes browser)
- Phase 1: MLflow backend choice critical - SQLite bottlenecks beyond ~100 runs; consider PostgreSQL if planning extensive tuning

## Session Continuity

Last session: 2026-02-11
Stopped at: Completed 01-01-PLAN.md (Backend foundation)
Resume file: None

---
*State initialized: 2026-02-11*
*Last updated: 2026-02-11 after completing plan 01-01*
