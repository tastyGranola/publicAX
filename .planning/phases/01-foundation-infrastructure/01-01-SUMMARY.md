---
phase: 01-foundation-infrastructure
plan: 01
subsystem: backend-data-pipeline
tags: [fastapi, pandas, data-loading, caching, rest-api]
requires: []
provides:
  - backend-server
  - data-loading-api
  - dataset-caching
  - null-filtering
  - feature-group-selection
affects:
  - 01-02 (MLflow setup depends on backend structure)
  - 02-* (EDA endpoints will extend data API)
  - 03-* (Training pipeline depends on data service)
tech-stack:
  added:
    - FastAPI 0.115.6
    - uvicorn 0.32.1
    - pydantic 2.10.4
    - pydantic-settings 2.7.1
    - pandas 2.2.3
    - mlflow 2.18.0
  patterns:
    - Dependency injection via shared module
    - Threadpool execution for CPU-bound operations
    - Dataset caching with UUID references
    - Memory optimization with category dtypes
key-files:
  created:
    - backend/app/main.py (FastAPI app entry point)
    - backend/app/config.py (Pydantic settings)
    - backend/app/dependencies.py (Shared singletons)
    - backend/app/core/data_service.py (DataService with caching)
    - backend/app/api/data.py (Data pipeline REST API)
    - backend/app/models/requests.py (Pydantic request models)
    - backend/app/models/responses.py (Pydantic response models)
    - backend/requirements.txt (Python dependencies)
    - .gitignore (Python, MLflow, data files)
  modified: []
decisions:
  - id: ARCH-001
    decision: Use module-level singleton for DataService
    rationale: Single shared cache across all requests, simpler than FastAPI Depends
    alternatives: FastAPI Depends injection, request-scoped instances
    implications: All API handlers share same dataset cache
  - id: PERF-001
    decision: Run pandas operations in threadpool
    rationale: Avoid blocking FastAPI event loop during CPU-bound CSV processing
    alternatives: Async pandas (doesn't exist), separate worker process
    implications: Server stays responsive during large dataset operations
  - id: MEM-001
    decision: Optimize memory with category dtypes for low-cardinality columns
    rationale: 1.15M-row dataset requires memory optimization to fit in 8GB RAM
    alternatives: Chunked loading, Dask, database backend
    implications: ~30% memory reduction, one-time optimization on CSV load
metrics:
  duration: 10.4 minutes
  completed: 2026-02-11
---

# Phase 01 Plan 01: Backend Foundation Summary

**One-liner:** FastAPI backend with pandas-based data service for loading, caching, and configuring 1.15M-row health survey dataset with NULL filtering and feature group selection.

## What Was Built

Created the foundational backend infrastructure for the AX Health ML Platform:

1. **FastAPI Application**
   - Server entry point with CORS middleware
   - Router registration for data pipeline API
   - Startup logging and health check endpoint
   - OpenAPI documentation at /docs

2. **Configuration System**
   - Pydantic Settings for environment-based config
   - DATA_PATH, MLFLOW_TRACKING_URI, CORS_ORIGINS
   - Loads from .env file with defaults

3. **DataService Core**
   - Single raw CSV cache (loads once, filters multiple times)
   - Memory optimization: category dtypes for low-cardinality columns
   - Dataset state tracking with UUID references
   - Year subsetting (2017, 2018, 2019, 2020, 2023)
   - NULL threshold filtering (drop columns exceeding threshold)
   - Feature group selection (prefix-based column filtering)
   - Split configuration storage (random/temporal, ratios, seeds)
   - SHA256 hashing for configuration reproducibility

4. **REST API Endpoints**
   - POST /api/data/load - Load dataset by years, return UUID and metadata
   - POST /api/data/{id}/configure - Apply NULL threshold and feature groups
   - GET /api/data/{id}/summary - Comprehensive dataset state
   - GET /api/data/{id}/prefixes - Column prefix groups for frontend
   - GET /api/data/health - Health check

5. **Request/Response Models**
   - DataLoadRequest: years validation
   - DataConfigRequest: target, null_threshold, feature_groups, split config
   - DataLoadResponse: dataset_id, rows, columns, year_distribution, dtypes
   - DataConfigResponse: before/after columns, dropped list, split info
   - DataSummaryResponse: target distribution, null summary, feature groups

## Technical Highlights

**Memory Management:**
- Raw CSV loaded once and cached in DataService
- Category dtypes for object columns with <5% unique values
- Memory reduction: ~30% for typical health survey data
- Logged memory usage before/after optimization

**Performance:**
- All pandas operations run in `run_in_threadpool` to avoid blocking event loop
- Server stays responsive during multi-second CSV operations
- Year subsetting uses `.copy()` only when necessary

**Error Handling:**
- ValueError → 400 Bad Request (invalid years, missing columns)
- FileNotFoundError → 500 Internal Server Error
- All errors logged with context

**Testing Results:**
- Server starts on port 8000 without errors
- POST /load with [2017]: 228,381 rows, 663 columns, <5 seconds
- POST /configure with null_threshold=0.5: drops 371 columns (663→292)
- GET /summary: returns target distribution (203K class 2, 25K class 1)
- GET /prefixes: sma_ (25), ql_ (13), il_ (12), etc.

## Deviations from Plan

None - plan executed exactly as written.

## Dependencies

**Runtime:**
- Python 3.12+ (venv created at project root)
- Data file at `/Users/insilicogen/과제/AX/data/location_2017-2023_integrated_unified_v0.3.csv`

**Python Packages:**
- fastapi==0.115.6, uvicorn[standard]==0.32.1
- pydantic==2.10.4, pydantic-settings==2.7.1
- pandas==2.2.3, numpy==1.26.4, scikit-learn==1.5.2
- mlflow==2.18.0 (installed but not yet used)

## Next Phase Readiness

**Ready for 01-02 (MLflow Setup):**
- Backend structure established
- Can add mlflow router alongside data router
- DataService ready to integrate with experiment tracking

**Ready for Phase 02 (EDA):**
- Data loading and caching working
- Can add EDA endpoints that call data_service.get_dataset()
- Feature groups available for frontend selection

**Blockers/Concerns:**
- None identified
- Memory usage acceptable for 1.15M rows (~3-4GB after optimization)

**Verification:**
```bash
cd backend
source /Users/insilicogen/과제/AX/.venv/bin/activate
uvicorn app.main:app --port 8000

# In another terminal:
curl http://localhost:8000/
curl http://localhost:8000/api/data/health
curl -X POST http://localhost:8000/api/data/load -H "Content-Type: application/json" -d '{"years": [2017]}'
```

## Commits

1. **e90a8ab** - chore(01-01): create backend project structure with FastAPI app and configuration
   - Backend directory structure, FastAPI app, Pydantic models, requirements.txt, .gitignore

2. **9be315e** - feat(01-01): implement DataService with CSV loading, caching, and data operations
   - DataService with load, configure, summary, prefixes methods
   - Memory optimization with category dtypes
   - SHA256 configuration hashing

3. **7066fba** - feat(01-01): wire data API router with service layer and verify endpoint chain
   - Data API endpoints with threadpool execution
   - Error handling and logging
   - Full endpoint verification (load, configure, summary, prefixes)

---

**Execution:** 2026-02-11T07:06:04Z to 2026-02-11T07:16:26Z (10.4 minutes)
**Status:** ✅ Complete - All 3 tasks committed, all endpoints verified
