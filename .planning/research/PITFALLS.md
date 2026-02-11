# Domain Pitfalls: ML Experiment Platform

**Domain:** Full-stack ML experiment platform for large tabular data
**Stack:** React + FastAPI + MLflow + Optuna + Tree models
**Dataset:** ~1.15M rows x 663 columns
**Researched:** 2026-02-11
**Confidence:** MEDIUM (based on training data and domain patterns, not verified with external sources due to tool limitations)

## Critical Pitfalls

Mistakes that cause rewrites, performance collapse, or unusable systems.

### Pitfall 1: Memory Explosion from Naive SHAP Computation

**What goes wrong:**
Computing SHAP values for tree models on 1.15M rows loads entire dataset + model + explainer into memory simultaneously. With 663 features, TreeExplainer can consume 20-50GB+ RAM depending on tree depth and number of estimators. System becomes unresponsive or crashes.

**Why it happens:**
- SHAP's TreeExplainer builds internal data structures proportional to dataset size
- Default behavior computes all interactions, not just main effects
- Developers test on small samples (1000 rows), works fine, then apply to full dataset
- No streaming or batching considered upfront

**Consequences:**
- Backend server OOM kills during feature importance computation
- WebSocket connections timeout waiting for SHAP results
- UI appears frozen, users force-refresh and trigger duplicate jobs
- Have to rewrite feature importance system after deployment

**Prevention:**
1. **Sample by default:** Compute SHAP on stratified sample (10K-50K rows) unless user explicitly requests full dataset
2. **Batch processing:** If full dataset needed, process in chunks and aggregate results
3. **Memory-efficient alternatives first:** Use `TreeExplainer(model, data, feature_perturbation='tree_path_dependent')` which is faster and uses less memory
4. **Progress indicators:** Show "Computing SHAP on 50K sample..." so users understand it's not the full dataset
5. **Fallback hierarchy:** SHAP → Permutation importance → Built-in feature_importances_ based on data size

**Detection:**
- Memory profiling shows >50% RAM usage during SHAP computation
- FastAPI worker processes killed by OS
- WebSocket timeout errors in frontend logs
- Feature importance requests take >60 seconds

**Phase mapping:** Address in "Feature Importance" phase — design with sampling from day 1.

---

### Pitfall 2: SQLite MLflow Backend Becomes Bottleneck

**What goes wrong:**
MLflow with SQLite backend degrades rapidly beyond ~100 experiment runs. Concurrent writes fail, UI queries timeout, experiment listing becomes unusably slow. SQLite's single-writer limitation causes serialization.

**Why it happens:**
- MLflow docs show SQLite for "quick start" examples
- Works fine for first few experiments during development
- No concurrent access patterns tested early
- Migration to PostgreSQL/MySQL requires schema changes and data migration

**Consequences:**
- Hyperparameter tuning with 100+ Optuna trials causes write conflicts
- Experiment comparison UI loads for 10-20 seconds
- Artifact logging fails intermittently during training
- Manual migration to PostgreSQL mid-project loses experiment history or requires complex export/import

**Prevention:**
1. **Start with proper backend:** Use PostgreSQL even for local deployment (Docker container)
2. **If SQLite used:** Plan migration path before first production experiment
3. **Connection pooling:** Configure MLflow tracking server with appropriate connection settings
4. **Artifact storage separation:** Use filesystem artifacts, not in-database, to reduce DB load
5. **Index strategy:** Create indexes on experiment_id, run_id, metric keys early

**Detection:**
- SQLite database file grows beyond 100MB
- "Database is locked" errors in MLflow logs
- Experiment page load time >3 seconds
- Optuna trials failing to log to MLflow

**Phase mapping:** Address in Infrastructure Setup phase — choose backend before first experiment runs.

---

### Pitfall 3: Frontend State Explosion from Real-Time Updates

**What goes wrong:**
WebSocket sends every training metric (loss per batch, accuracy per epoch) to React frontend. With long-running experiments, state grows unbounded. Re-renders become slow, memory leaks accumulate, browser tab crashes.

**Why it happens:**
- Initial implementation stores all received messages in React state
- Each metric update triggers re-render of expensive chart components
- No throttling or windowing of real-time data
- Works fine for 100 updates, fails at 10,000+

**Consequences:**
- Browser becomes unresponsive after 30 minutes of training
- Users lose monitoring ability for long experiments
- Memory leak requires page refresh, losing current view state
- Chart rendering slows to 1-2 FPS

**Prevention:**
1. **Windowed data:** Keep only last N metric points in state (e.g., 1000 points)
2. **Throttle updates:** Send metrics every 1-2 seconds, not every batch
3. **Aggregation server-side:** Send epoch-level metrics by default, batch-level on request
4. **Virtual scrolling:** Use libraries like react-window for large metric lists
5. **Web workers:** Offload chart data processing to background thread
6. **Disconnection tolerance:** Store metrics server-side; frontend can reconnect and catch up

**Detection:**
- React DevTools shows state size >10MB
- Browser memory usage increases over time without plateauing
- Chart FPS drops below 10 during active training
- Console warnings about too many re-renders

**Phase mapping:** Address in Real-Time Progress phase — design windowing before WebSocket implementation.

---

### Pitfall 4: Naive Pandas Operations on Full Dataset

**What goes wrong:**
Loading entire 1.15M x 663 DataFrame into memory for every operation. Operations like `.fillna()`, `.drop()`, `.merge()` create multiple full copies, multiplying memory usage 3-5x. System swaps or crashes.

**Why it happens:**
- Pandas is default tool for tabular data in Python ML ecosystem
- Most tutorials use small datasets where in-memory operations are fine
- Lazy evaluation not considered (Dask, Polars alternatives)
- Imputation methods (KNN, MICE) iterate over full dataset

**Consequences:**
- Data preprocessing takes 10+ minutes per operation
- Backend becomes unresponsive during data loading
- Multiple concurrent experiments impossible due to memory constraints
- Code that works on developer's 64GB RAM fails on 32GB production server

**Prevention:**
1. **Chunked processing:** Use `pd.read_csv(chunksize=...)` and process incrementally
2. **Polars or Dask:** Consider memory-efficient alternatives for large operations
3. **Column subsetting:** Load only required columns, not all 663
4. **Efficient dtypes:** Use categorical for string columns, int32 instead of int64 where appropriate
5. **Memory profiling:** Use `memory_profiler` decorator on preprocessing functions
6. **Lazy imputation:** Fit imputer on sample, transform in chunks
7. **Disk-backed operations:** Write intermediate results to Parquet, reload as needed

**Detection:**
- `df.memory_usage(deep=True).sum()` shows >10GB for single DataFrame
- System memory usage spikes to 90%+ during preprocessing
- Operations take >30 seconds on modern hardware
- Swap usage increases during ML operations

**Phase mapping:** Address in Data Pipeline phase — design chunking strategy before preprocessing logic.

---

### Pitfall 5: WebSocket Connection State Mismanagement

**What goes wrong:**
Frontend loses WebSocket connection (network hiccup, server restart), but training continues on backend. User sees stale UI or "Connected" status while missing updates. Reconnection attempts fail or create duplicate subscriptions.

**Why it happens:**
- Initial implementation assumes stable connection
- No heartbeat or connection health monitoring
- Reconnection logic added as afterthought
- Server doesn't track which clients need which experiment updates

**Consequences:**
- Users refresh page, lose context of which experiment they were monitoring
- Multiple WebSocket connections from same client after reconnects
- Training completes but UI shows "In Progress"
- Memory leak on server from orphaned connections

**Prevention:**
1. **Heartbeat protocol:** Ping/pong every 30 seconds to detect dead connections
2. **Automatic reconnection:** Exponential backoff reconnection in frontend
3. **Session resumption:** Send last-received message ID on reconnect to catch up
4. **Server-side cleanup:** Close orphaned connections after timeout
5. **Idempotent subscriptions:** Use experiment_id as subscription key, not connection ID
6. **Fallback polling:** If WebSocket fails, fall back to HTTP polling for critical updates
7. **Connection status UI:** Clear indicator of connected/disconnected/reconnecting

**Detection:**
- WebSocket connections in browser DevTools show multiple simultaneous connections
- Server metrics show connections increasing without corresponding decreases
- Users report "missing updates" during training
- Network tab shows failed WebSocket upgrade attempts

**Phase mapping:** Address in Real-Time Progress phase — implement reconnection before handling disconnections.

---

## Moderate Pitfalls

Mistakes that cause delays, technical debt, or poor UX.

### Pitfall 6: No Experiment Reproducibility from Day 1

**What goes wrong:**
Experiments aren't reproducible because random seeds, library versions, data versions, or preprocessing steps aren't logged. Results vary between runs with "same" parameters.

**Prevention:**
- Log random seeds for train/test split, model initialization, Optuna sampler
- Log library versions (pandas, sklearn, xgboost, etc.) in MLflow tags
- Log data fingerprint (hash of dataset or row count + column count)
- Log preprocessing pipeline parameters (imputation method, threshold values)
- Use MLflow's `log_dict()` to save full configuration JSON

**Detection:**
- Same hyperparameters produce different metrics across runs
- Users ask "why can't I reproduce this result?"
- No way to identify which code version produced a result

---

### Pitfall 7: Feature Engineering Logic Split Between Frontend and Backend

**What goes wrong:**
NULL threshold filtering implemented in React, feature group selection in FastAPI, imputation in Python preprocessing. Logic duplicated or inconsistent between layers.

**Prevention:**
- Keep feature selection logic entirely in backend
- Frontend sends selection criteria (thresholds, group names), backend applies
- Return preview of selected features to frontend for confirmation
- Single source of truth for column metadata (groups, types, null percentages)

**Detection:**
- Bug fixes require changes in both frontend and backend
- Frontend and backend have different understandings of "feature groups"
- Test coverage requires both JS and Python tests for same logic

---

### Pitfall 8: Class Imbalance Ignored Until Evaluation

**What goes wrong:**
Train model on imbalanced dataset (e.g., 90% negative, 10% positive), achieve 90% accuracy, realize model predicts all negatives. No class weights or resampling considered.

**Prevention:**
- Compute and display class distribution during data upload/preview
- Default to `scale_pos_weight` for XGBoost, `class_weight='balanced'` for sklearn
- Warn user if imbalance ratio >3:1
- Show precision/recall/F1, not just accuracy, by default
- Consider SMOTE/ADASYN in preprocessing options

**Detection:**
- High accuracy but low F1 score
- Confusion matrix shows model predicts single class
- Users report "model doesn't work" despite good accuracy

---

### Pitfall 9: Optuna Study Timeout Kills Long-Running Trials

**What goes wrong:**
Set Optuna study timeout to 1 hour, but individual tree model training takes 45 minutes on large dataset. Study stops after 1-2 trials, never explores hyperparameter space.

**Prevention:**
- Use `n_trials` instead of `timeout` for tree models on large data
- Estimate single trial duration during first run, adjust study accordingly
- Implement per-trial timeout separately from study timeout
- Show estimated study duration based on first trial: "Trial 1 took 30min, 50 trials = ~25 hours"
- Support study pause/resume for long optimizations

**Detection:**
- Optuna studies complete with <5 trials
- Best trial is first or last trial (no convergence)
- Study logs show timeout before completion

---

### Pitfall 10: No Intermediate Checkpointing for Long Training

**What goes wrong:**
Training XGBoost on 1.15M rows takes 2 hours. Server crashes at 1:50, all progress lost. No checkpointing or partial results saved.

**Prevention:**
- Use XGBoost/LightGBM callbacks to save model checkpoints every N iterations
- Log intermediate metrics to MLflow during training, not just at end
- Implement training resume from checkpoint
- Save feature importance after each boost round
- Store preprocessing artifacts (imputers, scalers) early in pipeline

**Detection:**
- Users report "lost 2 hours of work" after crashes
- No partial results available for interrupted experiments
- Re-running failed experiments starts from scratch

---

### Pitfall 11: Feature Names with Special Characters Break Parquet/SHAP

**What goes wrong:**
Column names like `dia_*`, `cob_*` contain characters that break Parquet column naming, SHAP plotting, or Optuna parameter space definition.

**Prevention:**
- Sanitize column names on data load: alphanumeric + underscore only
- Store original→sanitized name mapping for display purposes
- Validate feature names before passing to model training
- Use consistent naming convention: `group_feature_name` not `group.feature.name`

**Detection:**
- Parquet save/load fails with "invalid column name" errors
- SHAP plots show mangled feature names or fail to render
- Optuna suggests parameter names that aren't valid Python identifiers

---

### Pitfall 12: No Cancellation Mechanism for Long-Running Jobs

**What goes wrong:**
User starts 100-trial Optuna study, realizes wrong dataset selected, no way to stop. Backend continues wasting compute for hours.

**Prevention:**
- Implement job cancellation endpoint: `POST /experiments/{id}/cancel`
- Use asyncio tasks or Celery tasks that check cancellation flags
- WebSocket sends cancellation to backend immediately
- Show "Canceling..." state in UI, confirm when backend acknowledges
- Clean up partial artifacts after cancellation

**Detection:**
- Users report frustration about inability to stop experiments
- Server resources exhausted by unwanted experiments
- Manual server restart required to stop jobs

---

## Minor Pitfalls

Mistakes that cause annoyance but are fixable.

### Pitfall 13: Experiment Naming Collisions

**What goes wrong:**
Multiple experiments named "test" or auto-generated names like "exp_1" cause confusion.

**Prevention:**
- Generate unique default names: `{dataset}_{model}_{timestamp}`
- Validate uniqueness before creation
- Allow user-provided names with reasonable length limits
- Show existing experiment names when creating new one

---

### Pitfall 14: No Data Validation Before Training

**What goes wrong:**
User selects 0 features, clicks "Train", backend crashes with "empty DataFrame" error.

**Prevention:**
- Validate minimum feature count (>1)
- Check for all-null columns after filtering
- Verify target column exists and has valid values
- Validate train/test split results in non-empty sets
- Return clear error messages to frontend

---

### Pitfall 15: Logs and Artifacts Fill Disk

**What goes wrong:**
MLflow artifacts directory grows to 100GB+ with saved models, SHAP plots, confusion matrices. Disk space exhausted.

**Prevention:**
- Implement artifact retention policy (delete after 30 days)
- Compress artifacts before storage
- Allow user to delete old experiments from UI
- Monitor disk usage, warn at 80% full
- Store only essential artifacts by default (model + metrics, not plots)

---

### Pitfall 16: No Progress Indication for Long Data Loading

**What goes wrong:**
Uploading or processing 1.15M row CSV takes 30 seconds, UI shows nothing, user thinks it froze.

**Prevention:**
- Show progress bar for file upload with percentage
- Stream processing progress via WebSocket: "Loaded 500K rows..."
- Display estimated time remaining based on first chunk
- Allow background processing with notification when complete

---

### Pitfall 17: Hardcoded Hyperparameter Ranges

**What goes wrong:**
Optuna search space hardcoded in backend: `learning_rate: (0.01, 0.1)`. User wants to search different range, must modify code.

**Prevention:**
- Make hyperparameter ranges configurable from frontend
- Provide sensible defaults but allow override
- Store search space definition with experiment
- Validate ranges (min < max, positive where required)

---

## Phase-Specific Warnings

| Phase Topic | Likely Pitfall | Mitigation |
|-------------|---------------|------------|
| Data Pipeline | Pitfall 4 (memory explosion) | Design chunking strategy first |
| Feature Selection | Pitfall 7 (logic split) | Keep all logic in backend |
| Model Training | Pitfall 10 (no checkpointing) | Implement callbacks before first long training |
| Feature Importance | Pitfall 1 (SHAP memory) | Sample by default, full dataset optional |
| HPO Integration | Pitfall 9 (timeout issues) | Use n_trials, estimate duration |
| Real-Time Progress | Pitfall 3 (state explosion), Pitfall 5 (connection management) | Window data and implement reconnection from start |
| MLflow Setup | Pitfall 2 (SQLite bottleneck) | Use PostgreSQL even for local deployment |
| Experiment Management | Pitfall 6 (reproducibility) | Log everything from first experiment |

---

## Technology-Specific Gotchas

### MLflow + SQLite
- **Issue:** `database is locked` errors under concurrent access
- **Fix:** Use WAL mode: `sqlite3.connect('mlflow.db', check_same_thread=False, timeout=10.0)` with `PRAGMA journal_mode=WAL`
- **Better:** Just use PostgreSQL

### XGBoost + Large Data
- **Issue:** Default parameters create huge trees, slow training
- **Fix:** Set `max_depth=6`, `subsample=0.8`, `colsample_bytree=0.8` as defaults
- **Monitor:** `tree.max_depth` and `tree.num_nodes` in booster dump

### SHAP + Tree Models
- **Issue:** `model_output='raw'` vs `model_output='probability'` gives different results
- **Fix:** Use `model_output='probability'` for classifiers, document in UI
- **Alternative:** Use `shap.TreeExplainer(model, approximate=True)` for faster computation

### Optuna + MLflow
- **Issue:** Logging trial to MLflow inside objective function creates nested runs
- **Fix:** Use `optuna.integration.MLflowCallback` instead of manual logging
- **Watch:** Experiment hierarchy becomes confusing if both methods mixed

### FastAPI + Long-Running Tasks
- **Issue:** HTTP request timeouts for training tasks
- **Fix:** Use background tasks or Celery, return task_id immediately
- **Pattern:** `POST /train` returns `{task_id}`, poll `GET /train/{task_id}/status`

### React + Large Tables
- **Issue:** Rendering 663 column table freezes browser
- **Fix:** Use virtualization (react-window) or paginate columns
- **UX:** Show column groups collapsed by default

### WebSocket + FastAPI
- **Issue:** CORS errors in development (React:3000, FastAPI:8000)
- **Fix:** Configure CORS middleware to allow WebSocket upgrade
- **Dev mode:** Use proxy in React dev server to avoid CORS

---

## Critical Path Pitfalls

These pitfalls affect project success if not addressed early:

1. **Memory management strategy (Pitfall 1, 4)** - Must be designed before first data load
2. **MLflow backend choice (Pitfall 2)** - Migration after experiments exist is painful
3. **WebSocket architecture (Pitfall 3, 5)** - Refactoring connection handling breaks existing UI
4. **Feature selection architecture (Pitfall 7)** - Logic split creates maintenance burden

---

## Confidence Note

**Sources:** This document is based on training data (knowledge cutoff January 2025) and common patterns in ML platform development. Due to tool access limitations, I could not verify specific details against current MLflow, Optuna, SHAP, FastAPI documentation.

**Confidence levels:**
- **HIGH confidence:** General patterns (memory issues with large data, SQLite bottlenecks, WebSocket reconnection, Pandas memory usage)
- **MEDIUM confidence:** Specific technology behaviors (SHAP memory usage patterns, Optuna timeout behavior, MLflow SQLite limits)
- **LOW confidence:** Exact parameters or thresholds (specific memory numbers, timeout values)

**Recommendation:** Validate specific technical details (SHAP memory usage formulas, MLflow performance limits, Optuna study behaviors) against official documentation when implementing prevention strategies.

---

## Summary for Roadmap

**Must address in architecture phase:**
- Memory management strategy for 1.15M rows (chunking, sampling)
- MLflow backend choice (PostgreSQL vs SQLite)
- WebSocket reconnection and state management

**Must address in each feature phase:**
- Feature Importance: SHAP sampling strategy
- Data Pipeline: Chunked processing
- Real-Time Progress: State windowing

**Can defer to refinement:**
- Experiment naming, artifact cleanup, progress indicators

**Requires ongoing attention:**
- Reproducibility logging (every experiment)
- Connection state management (every WebSocket feature)
- Memory profiling (every data operation)
