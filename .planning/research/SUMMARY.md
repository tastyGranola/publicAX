# Project Research Summary

**Project:** AX Health ML Platform
**Domain:** Full-stack ML experiment tracking platform for large-scale health survey data
**Researched:** 2026-02-11
**Confidence:** MEDIUM-HIGH

## Executive Summary

The AX Health ML Platform is a specialized ML experiment tracking system designed for analyzing Korea Community Health Survey data (1.15M rows × 663 columns). Expert systems in this domain combine robust backend ML pipelines (FastAPI + pandas + tree models) with real-time progress monitoring (WebSocket) and experiment storage (MLflow). The platform must handle three critical challenges: (1) memory management for large tabular data, (2) real-time streaming of long-running hyperparameter optimization, and (3) reproducible experiment tracking with explainability.

The recommended approach uses a layered architecture with FastAPI orchestrating ML computation (XGBoost, LightGBM, CatBoost via Optuna), MLflow handling persistence (SQLite for single-user, upgradable to PostgreSQL), and React providing responsive dashboards with WebSocket-driven progress updates. This mirrors production ML platforms like Weights & Biases but remains local-first for data security. Critical differentiators include domain-specific EDA (NULL analysis, feature group selection), year subsetting for temporal data, and integrated feature importance comparison (SHAP + permutation + gain).

Key risks center on memory management (SHAP on full dataset can consume 50GB+), WebSocket state explosion (unbounded metric streaming), and premature technology choices (SQLite bottlenecks beyond 100 runs). Mitigation requires designing sampling strategies from day one, implementing state windowing for real-time updates, and planning MLflow backend upgrades before first production experiments. The research indicates high confidence in core patterns (FastAPI + React + MLflow is industry standard) with medium confidence in optimal tooling choices (Recharts vs Plotly, SQLite vs PostgreSQL tradeoffs).

## Key Findings

### Recommended Stack

The stack follows modern Python ML platform patterns with emphasis on async capabilities and real-time communication. Python 3.11 (not 3.12) provides the best balance of performance and ML library compatibility as of early 2025. FastAPI serves as the natural choice for ML APIs due to native WebSocket support, automatic OpenAPI docs, and Pydantic validation—critical for managing complex experiment configurations. The frontend uses Vite + React 18 (not Next.js) since this is an internal tool without SEO requirements, avoiding unnecessary SSR complexity.

**Core technologies:**
- **FastAPI + Python 3.11**: Async API server with native WebSocket support—essential for streaming Optuna trial progress without polling overhead
- **React 18 + Vite + TypeScript**: Modern frontend with lightning-fast HMR; Vite replaces deprecated Create React App as standard React setup
- **TanStack Query + Zustand**: Server state (TanStack Query for API data caching, long-running operations) separated from UI state (Zustand for sidebar, tabs)
- **MLflow + SQLite**: Zero-config experiment tracking sufficient for single-user; PostgreSQL upgrade path if scaling to team
- **XGBoost + LightGBM + CatBoost**: All three boosters supported—CatBoost handles categorical features natively (valuable for survey data)
- **Optuna**: Bayesian hyperparameter optimization with native MLflow integration; clean API for trial logging
- **SHAP**: Standard explainability tool with optimized TreeExplainer for gradient boosters
- **WebSocket (not polling)**: 30-300 second Optuna trials make polling wasteful; WebSocket provides instant updates with bidirectional capability for future pause/cancel
- **Recharts**: React-native charting (~100KB) sufficient for EDA; Plotly (3MB) has unnecessary features for this use case

**Critical stack decisions:**
- Python 3.11 over 3.12: ML libraries had delayed 3.12 wheel releases through 2024; 3.11 is stable with 10-25% speedup over 3.10
- Vite over Next.js: SSR/SSG overkill for internal demo; Vite's simpler mental model and faster HMR better for research tool
- SQLite over PostgreSQL initially: Zero setup, sufficient for single-user (<10K experiments), portable database file—but PostgreSQL recommended if concurrent users planned
- TanStack Query over Redux: Redux overkill for single-user tool; TanStack Query handles long-running operations better with built-in caching/refetching

### Expected Features

Research reveals ML experiment platforms have well-defined feature tiers. "Table stakes" are features users expect from any experiment tracker (missing these makes the product feel broken). "Differentiators" are domain-specific capabilities that add unique value. "Anti-features" are common over-engineering mistakes to explicitly avoid.

**Must have (table stakes):**
- **Experiment list view** with search, filtering, sorting—users need to find experiments at a glance
- **Run comparison**—core value proposition of experiment tracking; side-by-side metrics, params, results
- **Metrics logging & visualization**—scalars (accuracy, F1), time-series (loss curves), line charts standard
- **Parameter tracking**—record hyperparameters for reproducibility; display alongside metrics
- **Run status tracking**—running/completed/failed indicators; essential for long experiments
- **Artifact storage**—model files, plots, datasets with upload/download and image preview
- **Search & filter**—query by name, params, metrics, tags; text-based or query builder
- **Reproducibility info**—Git hash, dependencies, random seeds, environment metadata

**Should have (competitive differentiators):**
- **Real-time progress updates** (project already has this)—WebSocket streaming sets apart from MLflow's refresh-required UI
- **Domain-specific EDA integration**—built-in NULL analysis, distributions, feature groups specialized for health survey data
- **Automated feature importance comparison**—aggregates SHAP, permutation, gain, correlation, mutual information in single view
- **Year subsetting for temporal data**—filter survey by year without reprocessing; specific to longitudinal datasets
- **Configurable target variable**—switch disease targets (diabetes, hypertension) without code changes
- **Feature group filtering**—select by column prefix (dia_*, mov_*); domain-specific for structured survey columns
- **Optuna integration dashboard**—parallel coordinates, importance plots, optimization history alongside experiments

**Defer (v2+ or explicitly avoid):**
- **Built-in Jupyter notebooks**—scope creep; users prefer external notebooks; provide export instead
- **Custom ML training loops**—not a training framework; integrate via MLflow APIs, remain framework-agnostic
- **Complex RBAC for single user**—over-engineering; defer auth to post-MVP
- **Model serving/deployment**—separate concern; better tools exist (BentoML, TorchServe); focus on tracking
- **Auto-ML/hyperparameter search**—you're tracking Optuna, not replacing it; visualize results, don't implement search
- **Experiment scheduling/queue**—adds complexity; users often use external orchestration (Airflow, Prefect)

### Architecture Approach

Full-stack ML platforms follow layered architecture with strict separation: presentation (React dashboards), API orchestration (FastAPI routers), business logic (service layer), computation (ML pipeline), and persistence (MLflow). The key architectural insight is handling long-running operations (10+ minute Optuna trials) without blocking: backend spawns background tasks, streams progress via WebSocket, stores results in MLflow; frontend subscribes to WebSocket, updates UI reactively, queries MLflow for historical data.

**Major components:**
1. **React Dashboards**—UI state management, user interaction, data visualization; communicates via HTTP REST + WebSocket
2. **FastAPI Routers**—HTTP endpoint exposure, request validation, response formatting; thin layer delegating to services
3. **Service Layer**—business logic isolation (data loading, EDA orchestration, training coordination); testable without HTTP
4. **ML Pipeline**—pandas operations, sklearn preprocessing, XGBoost/LightGBM/CatBoost training, Optuna tuning, SHAP computation
5. **MLflow Tracking**—experiment metadata (SQLite), artifact persistence (local filesystem); append-only, easy incremental integration

**Critical architectural patterns:**
- **DataFrame caching with reference IDs**: 1.15M-row DataFrame too large for HTTP responses; server maintains cache, returns dataset_id + metadata
- **WebSocket streaming for training**: Generator pattern yields trial results as ready; router streams to WebSocket; frontend updates in real-time
- **Background tasks for EDA**: Medium operations (5-60 seconds) use FastAPI BackgroundTasks; return task_id, client polls status
- **Service layer dependency injection**: Services depend on each other via constructor injection for clear dependency graph and testability
- **MLflow context managers**: `with mlflow.start_run()` ensures runs properly close even on exception; prevents orphaned runs

**Build order implications from architecture:**
1. Foundation (Data + MLflow)—all features depend on dataset loading and MLflow configuration
2. EDA + Visualization—researchers need EDA before training; validates preprocessing logic
3. Training Pipeline (Sync, No Optuna)—validates MLflow integration before adding Optuna complexity
4. Optuna + WebSocket Streaming—most complex component; builds on validated training pipeline
5. Feature Importance—depends on trained model; SHAP is expensive, similar to training
6. Results Dashboard—read-only, less complex; polish for stakeholder presentations

### Critical Pitfalls

The most dangerous pitfalls center on memory management, database scalability, and real-time state management—all amplified by large dataset size (1.15M rows) and long-running operations (Optuna trials).

1. **Memory explosion from naive SHAP computation**—Computing SHAP on 1.15M rows × 663 features can consume 20-50GB+ RAM. TreeExplainer builds data structures proportional to dataset size. **Prevention:** Sample by default (10K-50K rows), batch processing for full dataset, memory-efficient alternatives first (`feature_perturbation='tree_path_dependent'`), fallback hierarchy (SHAP → permutation → built-in importances). **Critical:** Design sampling strategy in Feature Importance phase from day 1.

2. **SQLite MLflow backend bottleneck**—MLflow with SQLite degrades beyond ~100 runs due to single-writer limitation. Hyperparameter tuning with 100+ Optuna trials causes write conflicts. **Prevention:** Use PostgreSQL even for local deployment (Docker container), or plan migration before first production experiment. Enable WAL mode if SQLite required. **Critical:** Choose backend in Infrastructure Setup phase before first experiments.

3. **Frontend state explosion from real-time updates**—WebSocket sends every metric update; unbounded state growth crashes browser after 30+ minutes. Each update triggers expensive chart re-renders. **Prevention:** Window data (keep last 1000 points), throttle updates (1-2 second intervals), aggregation server-side (epoch-level by default), virtual scrolling for lists, web workers for chart processing. **Critical:** Design windowing in Real-Time Progress phase before WebSocket implementation.

4. **Naive pandas operations on full dataset**—Operations like `.fillna()`, `.drop()` create multiple full copies, multiplying memory 3-5x. **Prevention:** Chunked processing (`pd.read_csv(chunksize=...)`), column subsetting (load only required columns), efficient dtypes (categorical, int32), lazy imputation (fit on sample, transform in chunks), disk-backed operations (Parquet intermediates). **Critical:** Design chunking strategy in Data Pipeline phase before preprocessing logic.

5. **WebSocket connection state mismanagement**—Network hiccups cause lost connections while training continues; reconnection creates duplicate subscriptions. **Prevention:** Heartbeat protocol (ping/pong every 30 seconds), automatic reconnection with exponential backoff, session resumption (send last message ID on reconnect), server-side cleanup of orphaned connections, fallback polling, clear connection status UI. **Critical:** Implement reconnection in Real-Time Progress phase before handling disconnections.

**Additional moderate pitfalls:**
- **No experiment reproducibility from day 1**—Log random seeds, library versions, data fingerprints, preprocessing params in every experiment
- **Feature engineering logic split between frontend and backend**—Keep all selection logic in backend; frontend sends criteria, backend applies
- **Class imbalance ignored until evaluation**—Display class distribution early; default to `scale_pos_weight` for XGBoost, `class_weight='balanced'` for sklearn
- **No intermediate checkpointing for long training**—Use XGBoost/LightGBM callbacks to save checkpoints every N iterations; log metrics during training
- **No cancellation mechanism for long-running jobs**—Implement `POST /experiments/{id}/cancel` endpoint; check cancellation flags in asyncio tasks

## Implications for Roadmap

Based on research findings, the project naturally decomposes into 6-8 phases with clear dependency ordering. The architecture reveals foundation-first requirements (data loading, MLflow setup), followed by iterative capability building (EDA, training, optimization), and final polish (results dashboard, explainability). Critical insight: Optuna + WebSocket is the most complex component and should be validated on simpler training pipeline first.

### Phase 1: Foundation (Project Scaffolding + Data Pipeline)
**Rationale:** All downstream features depend on dataset loading and MLflow configuration. Must establish FastAPI ↔ React communication patterns and validate data handling before building complex features.

**Delivers:**
- Vite + React + TypeScript frontend scaffolding
- FastAPI backend with CORS configuration
- MLflow initialization (SQLite backend + artifact directory)
- Data service: CSV loading, year subsetting, NULL threshold filtering
- Basic data upload dashboard (select years, preview metadata)

**Stack elements:**
- FastAPI 0.115+, Python 3.11, pandas 2.2+
- React 18, Vite 6, TailwindCSS 3.4
- MLflow 2.18+, SQLite backend

**Avoids:**
- Pitfall 4 (naive pandas operations)—implement chunking strategy from start
- Pitfall 2 (SQLite bottleneck)—choose backend before first experiments; consider PostgreSQL

**Architecture patterns:**
- Service layer with data_service for DataFrame caching
- Synchronous request-response pattern for fast operations (<5 seconds)
- Dataset reference IDs (not full DataFrame in responses)

**Research flag:** Standard patterns; skip `/gsd:research-phase`

---

### Phase 2: Exploratory Data Analysis
**Rationale:** Researchers need EDA before training to understand data quality, feature distributions, correlations. Validates preprocessing logic and establishes pattern for returning visualizations to frontend.

**Delivers:**
- EDA service: NULL analysis, correlation heatmaps, distribution plots
- Feature group selection (by column prefix: dia_*, mov_*, etc.)
- EDA dashboard: plot viewers, interactive feature selection
- Recharts integration for box plots, bar charts, heatmaps

**Stack elements:**
- Recharts 2.13+ for React-native charting
- pandas for correlation computation
- Backend generates plot images or JSON data for frontend rendering

**Avoids:**
- Pitfall 7 (feature logic split)—keep all feature selection in backend
- Pitfall 14 (no data validation)—validate feature count, null columns before EDA

**Architecture patterns:**
- Background tasks for slow EDA (correlation on 663 columns)
- Return plot data as JSON or base64 images
- Frontend renders with Recharts components

**Research flag:** Standard EDA patterns; skip `/gsd:research-phase`

---

### Phase 3: Basic Training Pipeline (No Optuna)
**Rationale:** Establish training pipeline with fixed hyperparameters before adding Optuna complexity. Validates MLflow integration with actual model training. Faster iteration (no 10-minute Optuna runs).

**Delivers:**
- Training service: Train single model (XGBoost, LightGBM, CatBoost) with fixed HPs
- MLflow logging: parameters, metrics (accuracy, F1, precision, recall), trained model
- Training dashboard: Configure model, submit training, poll for completion
- Basic results view: See run in MLflow with params/metrics

**Stack elements:**
- XGBoost 2.1+, LightGBM 4.5+, CatBoost 1.2+
- MLflow sklearn.log_model() for model persistence
- scikit-learn metrics for evaluation

**Avoids:**
- Pitfall 10 (no checkpointing)—use model callbacks for intermediate saves
- Pitfall 8 (class imbalance)—default to scale_pos_weight, display class distribution
- Pitfall 6 (no reproducibility)—log seeds, versions, data hash from first experiment

**Architecture patterns:**
- Synchronous training for fixed HP (fast enough for single run)
- MLflow context managers for clean run lifecycle
- Pydantic models for training configuration

**Research flag:** Standard training patterns; skip `/gsd:research-phase`

---

### Phase 4: Hyperparameter Optimization (Optuna + WebSocket)
**Rationale:** Most complex component—long-running operations (10+ minutes) with real-time progress streaming. Builds on validated training pipeline from Phase 3. Requires careful WebSocket state management.

**Delivers:**
- Optuna integration: Bayesian HP search with configurable trials
- WebSocket streaming: Real-time trial progress (trial number, score, best params)
- Training dashboard enhancements: Configure Optuna study, see live progress
- MLflow integration: Each trial logged as separate run with parent-child hierarchy

**Stack elements:**
- Optuna 4.1+ with MLflowCallback
- FastAPI WebSocket endpoint
- React WebSocket client (native WebSocket API or `use-websocket` hook)
- TanStack Query for managing training state

**Avoids:**
- Pitfall 3 (state explosion)—window metric data, keep last 1000 points
- Pitfall 5 (connection mismanagement)—heartbeat, auto-reconnect, session resumption
- Pitfall 9 (timeout kills trials)—use n_trials, not timeout; estimate duration

**Architecture patterns:**
- Generator pattern for streaming trial results
- WebSocket endpoint with reconnection support
- Background task spawns Optuna study, yields results
- Frontend updates progress bar and chart reactively

**Research flag:** NEEDS `/gsd:research-phase` for Optuna + MLflow integration patterns (less documented, requires API research)

---

### Phase 5: Feature Importance & Explainability
**Rationale:** Depends on trained models from Phase 3/4. SHAP computation is expensive (similar to training) and requires sampling strategy to avoid memory explosion.

**Delivers:**
- Feature importance service: SHAP, permutation importance, built-in gain
- Automated comparison: Aggregate multiple importance methods in single view
- Artifact logging: SHAP summary plots, waterfall plots, importance CSVs
- Feature importance dashboard: View and compare importance across runs

**Stack elements:**
- SHAP 0.46+ with TreeExplainer
- scikit-learn permutation_importance
- MLflow artifact logging for plots

**Avoids:**
- Pitfall 1 (SHAP memory explosion)—sample by default (10K-50K rows), full dataset optional
- Pitfall 11 (special characters break SHAP)—sanitize column names on load

**Architecture patterns:**
- Sample-based SHAP by default with user override
- Background task or WebSocket if full dataset SHAP requested
- Fallback hierarchy: SHAP → permutation → built-in importances
- Store importance results as artifacts in MLflow

**Research flag:** NEEDS `/gsd:research-phase` for SHAP memory optimization patterns (sampling strategies, batch processing)

---

### Phase 6: Results Dashboard & Experiment Comparison
**Rationale:** Read-only queries of MLflow backend. Less complex than training. Polish for stakeholder presentations. Provides experiment management capabilities.

**Delivers:**
- Experiment list view: Table with filtering, sorting, search
- Run comparison: Side-by-side metrics, parameters, artifacts
- Artifact viewer: Download models, view plots
- MLflow query service: Advanced filtering, metric-based sorting

**Stack elements:**
- MLflow search_runs() API
- TanStack Query for caching experiment data
- React table component with virtualization (if many runs)

**Avoids:**
- Pitfall 13 (naming collisions)—validate unique experiment names
- Pitfall 15 (disk fills)—implement retention policy, allow deletion

**Architecture patterns:**
- Synchronous HTTP queries to MLflow backend
- TanStack Query caching for fast navigation
- Lazy loading of artifacts (load on view, not on list)

**Research flag:** Standard patterns; skip `/gsd:research-phase`

---

### Phase 7: Domain-Specific Enhancements
**Rationale:** Features specific to health survey data analysis. Differentiators from generic ML platforms. Low-to-medium complexity builds on existing infrastructure.

**Delivers:**
- Year subsetting UI: Interactive year selection with dataset size preview
- Feature group visualization: Column prefix grouping (dia_*, mov_*, etc.)
- NULL analysis dashboard: Percentage by feature group, threshold recommendations
- Disease target switching: Dropdown to change outcome variable

**Stack elements:**
- Existing data service enhanced with year/group logic
- Recharts for NULL percentage visualizations
- Pydantic models for target variable configuration

**Avoids:**
- Pitfall 7 (logic split)—year/group logic entirely in backend

**Architecture patterns:**
- Extend data service with domain-specific methods
- Reuse existing dashboard components
- Store target configuration in MLflow tags

**Research flag:** Standard CRUD patterns; skip `/gsd:research-phase`

---

### Phase 8: Polish & Stakeholder Readiness
**Rationale:** Final refinements for presentation. Error handling, progress indicators, documentation. Makes platform presentable to stakeholders.

**Delivers:**
- Error handling: User-friendly messages, validation feedback
- Progress indicators: Loading states, upload progress, time estimates
- Documentation: User manual, demo script, reproducibility guide
- UI polish: Consistent styling, responsive design, accessibility

**Stack elements:**
- FastAPI exception handlers
- React loading skeletons, progress bars
- TailwindCSS for consistent design

**Avoids:**
- Pitfall 16 (no progress indication)—show progress for all slow operations
- Pitfall 12 (no cancellation)—add cancel buttons for long jobs

**Architecture patterns:**
- Global error boundary in React
- Optimistic UI updates with rollback
- Comprehensive logging for debugging

**Research flag:** Standard UX patterns; skip `/gsd:research-phase`

---

### Phase Ordering Rationale

**Dependency-driven sequencing:**
- Data pipeline must exist before any feature can work (Phase 1 first)
- EDA needs loaded data but not training (Phase 2 before Phase 3)
- Optuna builds on validated training (Phase 3 before Phase 4)
- Feature importance needs trained models (Phase 4 before Phase 5)
- Results dashboard consumes experiment history (later phase)

**Complexity management:**
- Simple patterns first (sync request-response in Phase 1-3)
- Complex patterns after validation (WebSocket in Phase 4 after sync training works)
- Most difficult component (Optuna + WebSocket) tackled mid-project when team has experience

**Risk mitigation:**
- Critical architectural decisions in Phase 1 (data caching, MLflow backend)
- Memory-intensive operations (SHAP) deferred to Phase 5 after sampling strategy designed
- WebSocket state management addressed in Phase 4 before accumulating technical debt

**Stakeholder value:**
- Phase 1-3 deliver working ML pipeline (can train and track experiments)
- Phase 4 adds key differentiator (real-time HP optimization)
- Phase 5-6 add explainability and management (research value)
- Phase 7-8 add polish and domain features (presentation-ready)

### Research Flags

**Phases needing deeper research during planning:**
- **Phase 4 (Optuna + WebSocket):** Complex integration of Optuna + MLflow + WebSocket; less documented than individual components; API research needed for parent-child run hierarchy, progress extraction, WebSocket reconnection patterns
- **Phase 5 (SHAP Memory Optimization):** Sparse documentation on SHAP sampling strategies for large datasets; need research on batch processing, memory-efficient tree_path_dependent mode, exact memory usage formulas

**Phases with standard patterns (skip research-phase):**
- **Phase 1 (Foundation):** FastAPI + React setup well-documented; pandas data loading is standard; MLflow initialization has clear docs
- **Phase 2 (EDA):** pandas EDA patterns are ubiquitous; Recharts integration straightforward; correlation/NULL analysis standard
- **Phase 3 (Basic Training):** XGBoost/LightGBM/CatBoost training well-documented; MLflow logging has clear examples; train/test split standard
- **Phase 6 (Results Dashboard):** MLflow query API documented; React table components standard; TanStack Query patterns established
- **Phase 7 (Domain Features):** Building on existing data service; standard CRUD operations
- **Phase 8 (Polish):** Standard UX patterns; error handling, loading states, documentation are general software practices

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | FastAPI + React + MLflow + Optuna is established pattern for ML platforms; versions verified against training data (Jan 2025); core technologies stable |
| Features | MEDIUM-HIGH | Table stakes derived from MLflow/W&B patterns (HIGH confidence); differentiators specific to project requirements (HIGH); platform comparison not verified (MEDIUM) |
| Architecture | HIGH | Layered architecture (React + FastAPI + service layer + MLflow) is standard; WebSocket streaming pattern common in ML platforms; service layer best practice |
| Pitfalls | MEDIUM-HIGH | General patterns (memory issues, database bottlenecks, state management) are HIGH confidence; specific thresholds (SHAP memory formulas, SQLite limits) are MEDIUM |

**Overall confidence:** MEDIUM-HIGH

Research is based on established patterns and mature technologies. Core architectural decisions (layered architecture, WebSocket for long operations, MLflow for persistence) are industry-standard with high confidence. Technology-specific details (SHAP memory usage formulas, Optuna timeout behavior, exact SQLite performance limits) have medium confidence due to inability to verify against current documentation.

### Gaps to Address

**During architecture phase:**
- **MLflow backend choice**: Validate SQLite performance limits for expected experiment volume; decide PostgreSQL migration timing if needed
- **Memory profiling**: Establish baseline memory usage for 1.15M-row DataFrame operations; determine sampling thresholds for SHAP

**During Phase 4 planning (Optuna + WebSocket):**
- **Optuna + MLflow integration**: Research parent-child run hierarchy; validate MLflowCallback usage; determine progress extraction method
- **WebSocket reconnection**: Research reconnection patterns; decide on heartbeat interval; design session resumption protocol

**During Phase 5 planning (Feature Importance):**
- **SHAP sampling strategy**: Research memory usage vs sample size; determine optimal sample size for 663 features; validate batch processing approach
- **SHAP alternatives**: Research `feature_perturbation='tree_path_dependent'` memory savings; validate permutation importance as fallback

**During implementation:**
- **Reproducibility validation**: Test that logged seeds/versions actually enable reproduction; validate Git hash capture works
- **Class imbalance handling**: Verify `scale_pos_weight` calculation for survey data class ratios; test balanced metrics display
- **Artifact storage limits**: Monitor disk usage growth; determine when to implement retention policy

## Sources

### Primary (HIGH confidence)
- **FastAPI official documentation**: WebSocket support, BackgroundTasks, async patterns, CORS configuration
- **MLflow official documentation**: Tracking API, SQLite backend configuration, artifact storage, model logging
- **Training knowledge (Jan 2025)**: Industry standard ML platform architectures (Weights & Biases, Neptune.ai patterns), React + FastAPI integration patterns, Optuna usage

### Secondary (MEDIUM confidence)
- **Stack recommendations**: Version numbers based on training cutoff (Jan 2025); TanStack Query v5, Zustand v5, Recharts 2.13 may have minor updates by Feb 2026
- **Pitfall thresholds**: Specific memory numbers (20-50GB for SHAP, 100MB SQLite limit) are estimates based on typical usage patterns, not verified measurements
- **Platform comparison**: MLflow vs W&B vs Neptune feature sets based on pre-Jan 2025 knowledge; current versions not verified

### Tertiary (LOW confidence, needs validation)
- **Python 3.12 compatibility**: Assumption that ML libraries had delayed 3.12 support through 2024; may be resolved by Feb 2026
- **SHAP memory formulas**: Exact memory usage calculations not verified; sampling strategies based on common patterns

**Verification needed:**
- Current versions of TanStack Query, Zustand, Recharts (as of Feb 2026)
- Python 3.12 wheel availability for XGBoost, LightGBM, CatBoost
- MLflow SQLite performance limits (run count, concurrent writes)
- SHAP memory usage for TreeExplainer with 663 features

**Note on research limitations:** WebSearch and WebFetch tools were unavailable during research. All findings based on training knowledge (January 2025 cutoff) and established software architecture principles. Confidence remains MEDIUM-HIGH because core technologies (FastAPI, React, MLflow, Optuna) are mature with stable patterns over multiple years.

---

*Research completed: 2026-02-11*
*Ready for roadmap: YES*
