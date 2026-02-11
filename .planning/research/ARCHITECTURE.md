# Architecture Patterns: Full-Stack ML Experiment Platform

**Domain:** ML Experiment Platform (Health Survey Data)
**Researched:** 2026-02-11
**Confidence:** HIGH (based on established patterns for React + FastAPI + MLflow platforms)

## Executive Summary

Full-stack ML experiment platforms follow a **layered architecture** with clear separation between presentation (React), API orchestration (FastAPI), computation (ML pipeline), and persistence (MLflow + SQLite). The key architectural challenge is handling **long-running ML operations** (10+ minute Optuna trials) without blocking the UI, solved through **WebSocket streaming + background task execution**.

For this platform:
- **Frontend (React)**: Stateful dashboards managing UI state and WebSocket connections
- **API Layer (FastAPI)**: Routers exposing REST + WebSocket endpoints
- **Service Layer (Python)**: Business logic for data processing, EDA, training orchestration
- **ML Pipeline (Python)**: Pandas data ops, sklearn pipelines, tree-based models, Optuna tuning
- **Tracking Layer (MLflow)**: Experiment metadata (SQLite) + artifact storage (local filesystem)

**Critical pattern**: Backend spawns background tasks for training, streams progress via WebSocket, stores results in MLflow. Frontend subscribes to WebSocket, updates UI reactively, queries MLflow for historical data.

## Recommended Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         PRESENTATION LAYER                          │
│                      React + TypeScript Frontend                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐             │
│  │   Data       │  │     EDA      │  │   Training   │             │
│  │  Dashboard   │  │  Dashboard   │  │  Dashboard   │             │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘             │
│         │                  │                  │                      │
│         │  REST API        │  REST API        │  WebSocket          │
│         ▼                  ▼                  ▼                      │
└─────────────────────────────────────────────────────────────────────┘
                             │
┌─────────────────────────────────────────────────────────────────────┐
│                          API LAYER                                  │
│                    FastAPI Backend (Routers)                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐             │
│  │   /data      │  │    /eda      │  │  /training   │             │
│  │   Router     │  │   Router     │  │   Router     │             │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘             │
│         │                  │                  │                      │
│         │                  │                  │  Background Task     │
│         ▼                  ▼                  ▼                      │
└─────────────────────────────────────────────────────────────────────┘
                             │
┌─────────────────────────────────────────────────────────────────────┐
│                        SERVICE LAYER                                │
│                    Business Logic Services                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐             │
│  │    data_     │  │     eda_     │  │  training_   │             │
│  │   service    │  │   service    │  │   service    │             │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘             │
│         │                  │                  │                      │
│         ▼                  ▼                  ▼                      │
└─────────────────────────────────────────────────────────────────────┘
                             │
┌─────────────────────────────────────────────────────────────────────┐
│                      COMPUTATION LAYER                              │
│                  ML Pipeline (pandas, sklearn, etc.)                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐             │
│  │   DataFrame  │  │     EDA      │  │   Training   │             │
│  │   Loading    │  │   Analysis   │  │   Pipeline   │             │
│  │   + Subset   │  │  + Plotting  │  │  + Optuna    │             │
│  └──────────────┘  └──────────────┘  └──────┬───────┘             │
│                                               │                      │
│                                               ▼                      │
│                    ┌──────────────────────────────┐                 │
│                    │   Feature Importance         │                 │
│                    │   (SHAP, Permutation, etc.)  │                 │
│                    └──────────────────────────────┘                 │
└─────────────────────────────────────────────────────────────────────┘
                             │
┌─────────────────────────────────────────────────────────────────────┐
│                      PERSISTENCE LAYER                              │
│                 MLflow + SQLite + File Storage                       │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │                    MLflow Tracking Server                     │  │
│  │  ┌──────────────┐                    ┌──────────────┐       │  │
│  │  │   Backend    │                    │   Artifact   │       │  │
│  │  │   (SQLite)   │                    │    Store     │       │  │
│  │  │              │                    │  (local FS)  │       │  │
│  │  │ Experiments  │                    │              │       │  │
│  │  │ Runs         │                    │  - Models    │       │  │
│  │  │ Parameters   │                    │  - Plots     │       │  │
│  │  │ Metrics      │                    │  - SHAP      │       │  │
│  │  └──────────────┘                    └──────────────┘       │  │
│  └──────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
```

### Component Boundaries

| Component | Responsibility | Communicates With | Protocol |
|-----------|---------------|-------------------|----------|
| **React Dashboards** | UI state management, user interaction, data visualization | FastAPI Routers | HTTP REST, WebSocket |
| **FastAPI Routers** | HTTP endpoint exposure, request validation, response formatting | Service Layer | Function calls |
| **Service Layer** | Business logic, orchestration, state coordination | ML Pipeline, MLflow | Function calls |
| **ML Pipeline** | Data processing, model training, feature engineering | Service Layer, MLflow | Function calls, MLflow API |
| **MLflow Tracking** | Experiment metadata storage, artifact persistence | ML Pipeline, Service Layer | MLflow Python API |
| **SQLite Database** | Relational storage for MLflow backend | MLflow Tracking Server | SQL |
| **Artifact Store** | File storage for models, plots, SHAP outputs | MLflow Tracking Server | Filesystem I/O |

### Data Flow Patterns

#### Pattern 1: Synchronous Request-Response (Data Loading, EDA Setup)

```
User Action (React)
  → HTTP POST /data/load
    → data_router.load_dataset()
      → data_service.load_csv()
        → pandas.read_csv()
      ← DataFrame metadata
    ← 200 OK {rows, columns, years}
  ← Update UI state
```

**Characteristics:**
- Fast operations (<5 seconds)
- Blocking request-response
- Return immediate results

**Use cases:**
- Load dataset metadata
- Configure NULL thresholds
- Select feature groups
- Request EDA plots (if pre-computed)

#### Pattern 2: Background Task + Polling (EDA Generation)

```
User Action (React)
  → HTTP POST /eda/analyze
    → eda_router.run_analysis()
      → BackgroundTasks.add_task(eda_service.generate_plots)
    ← 202 Accepted {task_id}
  → Poll GET /eda/status/{task_id}
    ← {status: "running" | "complete", results: {...}}
```

**Characteristics:**
- Medium operations (5-60 seconds)
- Non-blocking with task ID
- Client polls for completion

**Use cases:**
- Generate correlation heatmaps
- Compute mutual information scores
- Run permutation importance (if pre-training)

#### Pattern 3: WebSocket Streaming (Training + Optuna)

```
User Action (React)
  → WebSocket connect /ws/training
    → training_router.websocket_endpoint()
      → Spawn training_service.run_optuna_training()
        → For each Optuna trial:
            mlflow.start_run()
            train_model()
            mlflow.log_params()
            mlflow.log_metrics()
            websocket.send_json({trial: N, score: X})
            mlflow.end_run()
      → websocket.send_json({status: "complete", best_run_id: ...})
    ← Close WebSocket
  ← Update UI with final results
```

**Characteristics:**
- Long operations (10+ minutes)
- Real-time bidirectional streaming
- Progress updates every trial (~30-60 seconds per trial)

**Use cases:**
- Optuna hyperparameter tuning (100+ trials)
- Model training with intermediate metrics
- SHAP value computation (can be slow for large datasets)

#### Pattern 4: MLflow Query (Results Dashboard)

```
User Action (React)
  → HTTP GET /results/experiments
    → results_router.list_experiments()
      → mlflow_service.search_runs(filter_string)
        → MLflow Python API → SQLite query
        ← Run metadata (params, metrics)
      → mlflow_service.load_artifacts(run_id)
        ← Model files, SHAP plots
    ← 200 OK {runs: [...], artifacts: [...]}
  ← Render results table + visualizations
```

**Characteristics:**
- Read-only queries
- Synchronous HTTP
- Join metadata (SQLite) + artifacts (filesystem)

**Use cases:**
- List all experiments
- Compare runs by metrics
- Load feature importance plots
- Retrieve trained models

## Critical Architectural Decisions

### Decision 1: WebSocket vs Server-Sent Events (SSE)

**Chosen:** WebSocket

**Rationale:**
- **Bidirectional**: Frontend can send pause/cancel commands during training (future-proof)
- **Framework support**: FastAPI has first-class WebSocket support (`@app.websocket`)
- **React libraries**: Mature ecosystem (native WebSocket API, `use-websocket` hook)

**Alternative (SSE):**
- **Pros**: Simpler (HTTP-based), auto-reconnection, works through proxies
- **Cons**: Unidirectional (server → client only), less common in ML platforms

**Implementation:**
```python
# FastAPI
@router.websocket("/ws/training")
async def training_websocket(websocket: WebSocket):
    await websocket.accept()
    async for trial_result in training_service.run_training():
        await websocket.send_json(trial_result)
    await websocket.close()
```

```typescript
// React
const ws = new WebSocket("ws://localhost:8000/ws/training");
ws.onmessage = (event) => {
    const update = JSON.parse(event.data);
    setTrainingProgress(update);
};
```

### Decision 2: Background Tasks vs Celery

**Chosen:** FastAPI BackgroundTasks

**Rationale:**
- **Simplicity**: No external broker (Redis/RabbitMQ) required
- **Single-user**: Platform is single-researcher, no concurrency conflicts
- **Lightweight**: Training runs in same process, direct access to DataFrame in memory

**Alternative (Celery):**
- **Pros**: Distributed task queue, better for multi-user, task retry/failure handling
- **Cons**: Requires message broker, adds deployment complexity, overkill for single-user

**When to upgrade:** If platform needs to support multiple concurrent users running experiments

**Implementation:**
```python
from fastapi import BackgroundTasks

@router.post("/eda/analyze")
async def analyze(background_tasks: BackgroundTasks):
    task_id = generate_task_id()
    background_tasks.add_task(eda_service.run_analysis, task_id)
    return {"task_id": task_id, "status": "started"}
```

### Decision 3: MLflow Tracking Store: SQLite vs PostgreSQL

**Chosen:** SQLite

**Rationale:**
- **Zero setup**: Single file database, no server process
- **Sufficient scale**: Handles thousands of runs, each with 50+ params/metrics
- **Single-user**: No concurrent write conflicts
- **Portability**: Database file can be archived/shared with stakeholders

**Alternative (PostgreSQL):**
- **Pros**: Better concurrency, more scalable for team environments
- **Cons**: Requires PostgreSQL installation, harder to archive/share

**Schema:**
```
MLflow SQLite Schema:
- experiments (experiment_id, name, artifact_location)
- runs (run_id, experiment_id, start_time, end_time, status)
- params (run_id, key, value)  -- Optuna hyperparameters
- metrics (run_id, key, value, timestamp, step)  -- Accuracy, F1, etc.
- tags (run_id, key, value)  -- Dataset hash, year subset, feature groups
```

### Decision 4: Artifact Storage: Local Filesystem vs Object Store

**Chosen:** Local Filesystem

**Rationale:**
- **Data security**: Dataset cannot leave local machine
- **Simplicity**: No cloud credentials, network configuration
- **Performance**: Fast access to artifacts (no network latency)
- **Cost**: Free (no S3/GCS charges)

**Alternative (S3/GCS):**
- **Pros**: Scalable, team access, backup/versioning
- **Cons**: Violates data security constraint, adds complexity

**Directory structure:**
```
mlruns/
├── 0/  # Experiment ID
│   ├── meta.yaml
│   └── abc123/  # Run ID
│       ├── meta.yaml
│       ├── params/
│       │   ├── max_depth
│       │   └── learning_rate
│       ├── metrics/
│       │   ├── accuracy
│       │   └── f1_score
│       └── artifacts/
│           ├── model/
│           │   └── model.pkl
│           ├── shap_summary.png
│           └── feature_importance.csv
```

### Decision 5: DataFrame State Management

**Challenge:** 1.15M-row DataFrame is too large to pass in HTTP responses

**Solution:** Server-side caching with reference IDs

**Pattern:**
```python
# Service layer maintains DataFrame cache
class DataService:
    _cache: Dict[str, pd.DataFrame] = {}

    def load_dataset(self, years: List[int]) -> str:
        df = pd.read_csv("data.csv")
        df = df[df['examin_year'].isin(years)]
        dataset_id = hash(df)  # Or UUID
        self._cache[dataset_id] = df
        return dataset_id  # Return reference, not data

    def get_dataset(self, dataset_id: str) -> pd.DataFrame:
        return self._cache[dataset_id]
```

**Frontend stores only:**
- `dataset_id` (reference to server-side DataFrame)
- Metadata: `{rows: 500000, columns: 400, years: [2017, 2018]}`

**When to transfer data:**
- EDA plots: Return plot images (PNG/SVG), not raw data
- Results: Return summary statistics (mean, std), not full distributions
- Feature importance: Return top 20 features, not all 663 columns

### Decision 6: Service Layer Dependency Injection

**Pattern:** Services depend on each other through constructor injection

```python
# services/__init__.py
class DataService:
    def load_csv(self, path: str, years: List[int]) -> pd.DataFrame:
        ...

class TrainingService:
    def __init__(self, data_service: DataService, mlflow_service: MLflowService):
        self.data_service = data_service
        self.mlflow_service = mlflow_service

    def run_training(self, dataset_id: str, config: TrainingConfig):
        df = self.data_service.get_dataset(dataset_id)
        with self.mlflow_service.start_run():
            ...

# main.py (FastAPI startup)
data_service = DataService()
mlflow_service = MLflowService()
training_service = TrainingService(data_service, mlflow_service)

app.include_router(training_router(training_service))
```

**Benefits:**
- Clear dependency graph
- Testable (mock dependencies)
- Avoids circular imports

## Component Communication Patterns

### Frontend → Backend

| Operation | Method | Endpoint | Payload | Response |
|-----------|--------|----------|---------|----------|
| Load dataset | POST | /data/load | `{years: [2017, 2018]}` | `{dataset_id, rows, cols}` |
| Set NULL threshold | POST | /data/filter-nulls | `{dataset_id, threshold: 0.5}` | `{columns_kept, columns_dropped}` |
| Select feature groups | POST | /data/select-features | `{dataset_id, groups: ["dia_*", "cob_*"]}` | `{columns_selected}` |
| Generate EDA plot | POST | /eda/plot | `{dataset_id, plot_type, column}` | `{image_base64}` |
| Start training | WS | /ws/training | `{dataset_id, model, optuna_config}` | Stream: `{trial, metrics}` |
| List experiments | GET | /results/experiments | - | `[{run_id, params, metrics}]` |
| Get artifact | GET | /results/artifact/{run_id}/{path} | - | File download |

### Backend Services → MLflow

| Operation | MLflow API | When | Data Logged |
|-----------|------------|------|-------------|
| Create experiment | `mlflow.create_experiment()` | First training run | `experiment_name, artifact_location` |
| Start run | `mlflow.start_run()` | Each Optuna trial | `run_name, tags` |
| Log parameters | `mlflow.log_params()` | After Optuna suggests HPs | `{max_depth: 5, learning_rate: 0.01, ...}` |
| Log metrics | `mlflow.log_metrics()` | After model evaluation | `{accuracy: 0.85, f1: 0.82, ...}` |
| Log model | `mlflow.sklearn.log_model()` | After training | Pickled model + requirements |
| Log artifacts | `mlflow.log_artifact()` | After SHAP/FI | PNG plots, CSV tables |
| End run | `mlflow.end_run()` | Trial complete | Final status |

### Service Layer → ML Pipeline

| Service | Calls | Returns |
|---------|-------|---------|
| `data_service` | `pandas.read_csv()`, `df.dropna()` | `pd.DataFrame` |
| `eda_service` | `seaborn.heatmap()`, `matplotlib.savefig()` | Plot images (bytes) |
| `training_service` | `optuna.create_study()`, `study.optimize()` | Generator of trial results |
| `feature_importance_service` | `shap.TreeExplainer()`, `shap.summary_plot()` | SHAP values + plots |
| `mlflow_service` | `mlflow.search_runs()`, `mlflow.load_model()` | MLflow entities |

## Scalability Considerations

| Concern | At 1 User (Now) | At 5 Users (Future) | At 50 Users (Future) |
|---------|-----------------|---------------------|----------------------|
| **Dataset loading** | In-memory DataFrame cache (2-4 GB) | Shared cache with LRU eviction | Distributed cache (Redis) or DB |
| **Training concurrency** | Single background task | Queue with max 5 concurrent | Celery task queue + worker pool |
| **WebSocket connections** | 1 connection per user | 5 connections, separate training tasks | Load balancer + sticky sessions |
| **MLflow backend** | SQLite (sufficient) | SQLite (still sufficient) | PostgreSQL (concurrent writes) |
| **Artifact storage** | Local filesystem | Local filesystem (separate dirs per user) | Object storage (S3/GCS) |
| **Frontend state** | Local React state | Local React state | Consider Redux or Zustand |

**Current architecture is appropriate for single-user research tool.** No premature scaling needed.

## Build Order Implications

### Phase 1: Foundation (Data + MLflow)

**Goal:** Load dataset, establish MLflow tracking

**Components to build:**
1. FastAPI app skeleton + CORS
2. MLflow initialization (SQLite backend, artifact directory)
3. `data_service`: Load CSV, subset by years
4. `mlflow_service`: Wrapper for common MLflow operations
5. `/data` router: Load endpoint
6. React: Data dashboard (upload/select years)

**Why first:**
- All downstream features depend on dataset being loaded
- MLflow must be configured before any training
- Validates FastAPI ↔ React communication

**Validation:** Can load dataset, see run in MLflow UI (`mlflow ui`)

### Phase 2: EDA + Visualization

**Goal:** Analyze data, generate plots

**Components to build:**
1. `eda_service`: NULL analysis, correlation, plot generation
2. `/eda` router: Plot endpoints (may use BackgroundTasks if slow)
3. React: EDA dashboard (plot viewers, feature selection)

**Why second:**
- Researchers need EDA before training
- Validates data preprocessing logic
- Establishes pattern for returning images to frontend

**Validation:** Can generate heatmap, see NULL analysis, select feature groups

### Phase 3: Training Pipeline (Sync, No Optuna)

**Goal:** Train single model, log to MLflow

**Components to build:**
1. `training_service`: Train sklearn/XGBoost model (fixed HPs)
2. `/training` router: POST endpoint for training
3. MLflow logging integration (params, metrics, model)
4. React: Training dashboard (submit config, poll for status)

**Why third:**
- Validates MLflow integration with actual training
- Establishes training service patterns before adding Optuna complexity
- Faster iteration (no 10-minute Optuna runs)

**Validation:** Can train model, see run in MLflow with params/metrics/artifacts

### Phase 4: Optuna + WebSocket Streaming

**Goal:** Add hyperparameter tuning with real-time progress

**Components to build:**
1. Integrate Optuna into `training_service`
2. WebSocket endpoint in `/training` router
3. Stream trial results over WebSocket
4. React: WebSocket client, real-time progress UI

**Why fourth:**
- Most complex component (long-running + streaming)
- Builds on validated training pipeline
- Requires frontend/backend coordination

**Validation:** Can run 100-trial Optuna study, see progress updates every 30-60 seconds

### Phase 5: Feature Importance

**Goal:** Extract and visualize feature importance

**Components to build:**
1. `feature_importance_service`: SHAP, permutation, gain
2. `/feature-importance` router (may use BackgroundTasks for SHAP)
3. MLflow artifact logging for plots
4. React: Feature importance viewer

**Why fifth:**
- Depends on trained model from Phase 3/4
- SHAP is computationally expensive (similar to training)
- Can reuse WebSocket pattern if needed

**Validation:** Can compute SHAP values, see waterfall/summary plots

### Phase 6: Results Dashboard

**Goal:** Query and compare historical experiments

**Components to build:**
1. `mlflow_service`: Advanced queries (filter, sort, compare)
2. `/results` router: List runs, download artifacts
3. React: Results dashboard (table, comparison, artifact viewer)

**Why sixth:**
- Depends on having multiple runs logged (from Phase 4)
- Read-only, less complex than training
- Polish for stakeholder presentations

**Validation:** Can list all runs, sort by F1 score, compare feature importance across runs

## Patterns to Follow

### Pattern 1: Service Layer Isolates Business Logic

**What:** All business logic lives in services, not routers

**Why:**
- Routers are thin HTTP wrappers (validation, response formatting)
- Services are testable without FastAPI (unit tests don't need HTTP)
- Services can be reused across endpoints

**Example:**

```python
# BAD: Logic in router
@router.post("/data/load")
async def load_data(years: List[int]):
    df = pd.read_csv("data.csv")  # Logic in router
    df = df[df['examin_year'].isin(years)]
    return {"rows": len(df)}

# GOOD: Logic in service
@router.post("/data/load")
async def load_data(years: List[int]):
    dataset_id = data_service.load_dataset(years)  # Router delegates
    metadata = data_service.get_metadata(dataset_id)
    return metadata

# services/data_service.py
class DataService:
    def load_dataset(self, years: List[int]) -> str:
        df = pd.read_csv("data.csv")
        df = df[df['examin_year'].isin(years)]
        dataset_id = self._cache_dataset(df)
        return dataset_id
```

### Pattern 2: Pydantic Models for All Payloads

**What:** Define Pydantic models for requests and responses

**Why:**
- Automatic validation (FastAPI rejects invalid requests)
- Type safety (mypy/pyright can check)
- OpenAPI documentation (auto-generated API docs)

**Example:**

```python
from pydantic import BaseModel, Field

class DataLoadRequest(BaseModel):
    years: List[int] = Field(..., min_items=1, example=[2017, 2018])
    target_column: str = Field(default="dia_04z1")

class DataLoadResponse(BaseModel):
    dataset_id: str
    rows: int
    columns: int
    years: List[int]

@router.post("/data/load", response_model=DataLoadResponse)
async def load_data(request: DataLoadRequest):
    ...
```

### Pattern 3: Async/Await for I/O-Bound Operations

**What:** Use `async def` for endpoints that do I/O (file reads, MLflow queries)

**Why:**
- FastAPI can handle other requests while waiting for I/O
- Improves concurrency (multiple users don't block each other)

**When NOT to use:**
- CPU-bound operations (pandas, numpy, sklearn) — these are synchronous
- Use `await run_in_threadpool()` to run sync code in thread

**Example:**

```python
from fastapi.concurrency import run_in_threadpool

@router.post("/eda/correlation")
async def compute_correlation(dataset_id: str):
    # Pandas is CPU-bound, run in thread to not block event loop
    corr_matrix = await run_in_threadpool(
        eda_service.compute_correlation, dataset_id
    )
    return corr_matrix
```

### Pattern 4: MLflow Context Managers

**What:** Use `with mlflow.start_run()` to ensure runs are properly ended

**Why:**
- Auto-closes run even if exception occurs
- Prevents orphaned runs in SQLite
- Cleaner code

**Example:**

```python
def train_model(config: TrainingConfig):
    with mlflow.start_run(run_name=f"{config.model_type}_{timestamp}"):
        mlflow.log_params(config.dict())

        model = get_model(config.model_type)
        model.fit(X_train, y_train)

        y_pred = model.predict(X_test)
        metrics = compute_metrics(y_test, y_pred)
        mlflow.log_metrics(metrics)

        mlflow.sklearn.log_model(model, "model")
    # Run auto-ends here
```

### Pattern 5: Generator Pattern for Streaming

**What:** Use Python generators to stream results over WebSocket

**Why:**
- Memory-efficient (don't buffer all results)
- Enables real-time updates
- Clean separation of computation and streaming

**Example:**

```python
# Service: Yield results as they're ready
def run_optuna_training(config: TrainingConfig) -> Generator[TrialResult, None, None]:
    study = optuna.create_study()

    def objective(trial):
        # Train model with trial.suggest_* hyperparameters
        score = train_and_evaluate(trial)
        yield TrialResult(trial_number=trial.number, score=score)
        return score

    study.optimize(objective, n_trials=config.n_trials)

# Router: Stream to WebSocket
@router.websocket("/ws/training")
async def training_websocket(websocket: WebSocket, config: TrainingConfig):
    await websocket.accept()
    for result in training_service.run_optuna_training(config):
        await websocket.send_json(result.dict())
    await websocket.close()
```

## Anti-Patterns to Avoid

### Anti-Pattern 1: Passing Large DataFrames in HTTP Responses

**What:** Returning full DataFrame as JSON in response body

**Why bad:**
- 1.15M rows × 663 columns = 500+ MB JSON
- Serialization is slow (minutes)
- Frontend can't render this much data

**Instead:**
- Return dataset reference ID + metadata
- Generate plots/summaries server-side, return images
- If frontend needs raw data, paginate or filter server-side

```python
# BAD
@router.get("/data/{dataset_id}")
def get_data(dataset_id: str):
    df = data_service.get_dataset(dataset_id)
    return df.to_dict(orient="records")  # 500 MB response

# GOOD
@router.get("/data/{dataset_id}/summary")
def get_summary(dataset_id: str):
    df = data_service.get_dataset(dataset_id)
    return {
        "rows": len(df),
        "columns": list(df.columns),
        "dtypes": df.dtypes.astype(str).to_dict(),
        "sample": df.head(10).to_dict(orient="records")  # Only 10 rows
    }
```

### Anti-Pattern 2: Blocking Event Loop with CPU-Bound Work

**What:** Running pandas/numpy operations in `async def` without thread pool

**Why bad:**
- FastAPI event loop is blocked
- Other requests hang
- WebSocket connections timeout

**Instead:** Use `run_in_threadpool` or background tasks

```python
# BAD
@router.post("/eda/correlation")
async def correlation(dataset_id: str):
    df = data_service.get_dataset(dataset_id)
    corr = df.corr()  # Blocks event loop for 10+ seconds
    return corr.to_dict()

# GOOD
@router.post("/eda/correlation")
async def correlation(dataset_id: str):
    df = data_service.get_dataset(dataset_id)
    corr = await run_in_threadpool(df.corr)  # Runs in thread
    return corr.to_dict()
```

### Anti-Pattern 3: Not Using MLflow Tags for Metadata

**What:** Storing custom metadata (dataset hash, feature groups) only in params

**Why bad:**
- Params are for hyperparameters (numeric/categorical)
- Can't filter by metadata (MLflow search syntax limited)
- Mixes concerns (model config vs data config)

**Instead:** Use MLflow tags for metadata, params for hyperparameters

```python
# GOOD
with mlflow.start_run():
    # Tags: Data config
    mlflow.set_tag("dataset_hash", compute_hash(df))
    mlflow.set_tag("years", str([2017, 2018, 2019]))
    mlflow.set_tag("feature_groups", "dia_,cob_,ara_")

    # Params: Model hyperparameters
    mlflow.log_params({
        "max_depth": 5,
        "learning_rate": 0.01,
        "n_estimators": 100
    })
```

### Anti-Pattern 4: Storing Trained Models in Git

**What:** Committing `model.pkl` or `mlruns/` to Git

**Why bad:**
- Models are large (10+ MB) and binary (no diffs)
- MLflow already stores models in artifacts
- Git LFS adds complexity

**Instead:**
- `.gitignore` the `mlruns/` directory
- MLflow artifacts are the source of truth
- To share: Archive `mlruns/` directory separately (ZIP, external drive)

### Anti-Pattern 5: Recreating DataFrame on Every Request

**What:** Loading CSV from disk for every EDA/training request

**Why bad:**
- Slow (5+ seconds to load 1.15M rows)
- Wastes memory (multiple copies)
- Recomputes same subsets repeatedly

**Instead:** Cache DataFrame server-side with reference IDs

```python
# services/data_service.py
class DataService:
    def __init__(self):
        self._cache: Dict[str, pd.DataFrame] = {}

    def load_dataset(self, years: List[int]) -> str:
        cache_key = f"years_{'_'.join(map(str, years))}"

        if cache_key not in self._cache:
            df = pd.read_csv("data.csv")
            df = df[df['examin_year'].isin(years)]
            self._cache[cache_key] = df

        return cache_key

    def get_dataset(self, dataset_id: str) -> pd.DataFrame:
        return self._cache[dataset_id]
```

### Anti-Pattern 6: Exposing Internal Service Exceptions to Frontend

**What:** Letting Python stack traces propagate to HTTP responses

**Why bad:**
- Leaks implementation details
- Poor user experience
- Security risk (exposes file paths, library versions)

**Instead:** Use FastAPI exception handlers

```python
from fastapi import HTTPException

# Service
class DataService:
    def load_dataset(self, years: List[int]) -> str:
        if not years:
            raise ValueError("Must specify at least one year")
        # ...

# Router
@router.post("/data/load")
async def load_data(request: DataLoadRequest):
    try:
        dataset_id = data_service.load_dataset(request.years)
        return {"dataset_id": dataset_id}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Unexpected error: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")
```

## Testing Strategy

### Unit Tests (Services)

**What to test:**
- Service methods with mocked dependencies
- Data transformations (NULL filtering, feature selection)
- Metric computations

**Example:**
```python
def test_data_service_filter_nulls():
    df = pd.DataFrame({"a": [1, None, 3], "b": [None, None, None]})
    service = DataService()
    filtered = service.filter_by_null_threshold(df, threshold=0.5)
    assert "a" in filtered.columns
    assert "b" not in filtered.columns  # >50% NULL
```

### Integration Tests (API)

**What to test:**
- HTTP endpoints with TestClient
- Request/response validation
- Error handling

**Example:**
```python
from fastapi.testclient import TestClient

def test_load_data_endpoint():
    client = TestClient(app)
    response = client.post("/data/load", json={"years": [2017]})
    assert response.status_code == 200
    assert "dataset_id" in response.json()
```

### End-to-End Tests (Manual)

**What to test:**
- Full training workflow (load → EDA → train → results)
- WebSocket streaming (watch in browser)
- MLflow integration (check `mlruns/` directory)

## Deployment Considerations

### Local Development

```bash
# Backend
cd backend
uvicorn main:app --reload --port 8000

# Frontend
cd frontend
npm run dev

# MLflow UI (optional, for debugging)
mlflow ui --backend-store-uri sqlite:///mlflow.db --port 5000
```

### Single-Machine Deployment (Stakeholder Demo)

```bash
# Build frontend for production
cd frontend
npm run build

# Serve frontend + backend from single FastAPI app
# Use StaticFiles to serve React build from /app
uvicorn main:app --host 0.0.0.0 --port 8000
```

**FastAPI serves both:**
- React app at `/` (static files)
- API at `/api/*`
- WebSocket at `/ws/*`

### Data Security Notes

- **Do NOT deploy to cloud**: Dataset must stay local
- **No external network**: Bind to `localhost` or internal IP only
- **Access control**: Consider adding simple password auth if multiple researchers

## Documentation Requirements

### For Developers

- **API documentation**: Auto-generated from Pydantic models (`/docs` endpoint)
- **Service documentation**: Docstrings for public methods
- **Architecture diagram**: This document serves as source

### For Users (Stakeholders)

- **User manual**: How to run the platform, interpret results
- **Demo script**: Step-by-step walkthrough for presentations
- **Reproducibility guide**: How to re-run experiments from MLflow logs

## Key Insights for Roadmap

1. **Build order is dependency-driven**: Data → EDA → Training → Optuna → FI → Results
2. **WebSocket is most complex**: Save for Phase 4 after validating simpler patterns
3. **Service layer is testable**: Unit tests don't require FastAPI/React
4. **MLflow is append-only**: Easy to integrate incrementally (add more logging over time)
5. **Frontend is mostly display**: Heavy computation stays in backend, frontend just renders

## Confidence Assessment

- **HIGH**: Core patterns (FastAPI + React + MLflow) are well-established
- **HIGH**: WebSocket streaming pattern is common in ML platforms (e.g., Weights & Biases)
- **HIGH**: Service layer architecture is standard Python best practice
- **MEDIUM**: Optuna + MLflow integration (less documentation, but known to work)
- **MEDIUM**: DataFrame caching strategy (custom solution, not library-based)

## Sources

**Patterns based on:**
- FastAPI official documentation (WebSocket, BackgroundTasks, async patterns)
- MLflow documentation (tracking API, SQLite backend, artifact storage)
- Industry standard ML platform architectures (Weights & Biases, Neptune.ai, Comet.ml)
- React + FastAPI integration patterns (common in 2024-2026 full-stack apps)

**Note:** WebSearch/WebFetch tools were unavailable, so patterns are based on assistant training knowledge (January 2025) and established software architecture principles. Confidence remains HIGH because these are mature, stable technologies with consistent patterns over multiple years.
