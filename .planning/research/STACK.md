# Technology Stack

**Project:** AX Health ML Platform
**Researched:** 2025-02-11
**Confidence:** MEDIUM (based on training data through January 2025; WebSearch/WebFetch unavailable for verification)

## Recommended Stack

### Backend Framework

| Technology | Version | Purpose | Why | Confidence |
|------------|---------|---------|-----|------------|
| FastAPI | ^0.115.0 | REST API + WebSocket server | Best async Python web framework for ML applications. Native WebSocket support, automatic OpenAPI docs, Pydantic validation, excellent performance. Standard choice for ML platforms in 2025. | HIGH |
| Python | 3.11+ | Runtime | Python 3.11 offers 10-25% performance improvement over 3.10. All dependencies support 3.11+. Avoid 3.12 until mid-2025 for better ML library compatibility. | HIGH |
| Uvicorn | ^0.30.0 | ASGI server | De facto FastAPI server. Production-ready with --workers for multi-core. | HIGH |
| Pydantic | ^2.9.0 | Data validation | FastAPI dependency. V2 is 5-50x faster than V1. Type-safe request/response validation. | HIGH |

### Frontend Framework

| Technology | Version | Purpose | Why | Confidence |
|------------|---------|---------|-----|------------|
| React | ^18.3.0 | UI framework | Concurrent rendering, automatic batching. React 18+ is standard for 2025. Server Components not needed for this use case. | HIGH |
| TypeScript | ^5.6.0 | Type safety | Essential for maintainable React apps. TS 5.x has significant performance improvements. | HIGH |
| Vite | ^6.0.0 | Build tool | Replaces Create React App (deprecated). Lightning-fast HMR, optimized production builds, native ESM. Standard React setup for 2025. | HIGH |
| TanStack Query | ^5.60.0 | Server state management | Replaces React Query (renamed). Best library for API data fetching, caching, real-time updates. Essential for ML platform with long-running operations. | HIGH |
| Zustand | ^5.0.0 | Client state management | Lightweight (1KB), simple API. Better than Redux for this scale. Use for UI state only (not server data). | MEDIUM |
| Recharts | ^2.13.0 | Charting | React-native charting for EDA visualizations. Better API than Chart.js for React. Handles large datasets well. | HIGH |
| TailwindCSS | ^3.4.0 | Styling | Utility-first CSS. Fast development, consistent design, tree-shakeable. Standard for presentable demos. | HIGH |

### ML & Data Processing

| Technology | Version | Purpose | Why | Confidence |
|------------|---------|---------|-----|------------|
| pandas | ^2.2.0 | Data manipulation | Industry standard. 2.2+ has copy-on-write enabled by default (better memory). Handles 1.15M rows efficiently. | HIGH |
| numpy | ^1.26.0 | Numerical computing | pandas dependency. 1.26+ supports Python 3.12. | HIGH |
| scikit-learn | ^1.5.0 | ML utilities | Preprocessing, train/test split, metrics, base estimators. Essential foundation. | HIGH |
| XGBoost | ^2.1.0 | Gradient boosting | Industry standard for tabular data. 2.1+ has significant performance improvements. | HIGH |
| LightGBM | ^4.5.0 | Gradient boosting | Microsoft's gradient booster. Faster training than XGBoost on large datasets. Better memory efficiency. | HIGH |
| CatBoost | ^1.2.7 | Gradient boosting | Yandex's booster. Best handling of categorical features without encoding. Good for health survey data. | HIGH |
| Optuna | ^4.1.0 | Hyperparameter tuning | Best Bayesian optimization library. Native MLflow integration. Clean API. Standard for HP tuning in 2025. | HIGH |
| SHAP | ^0.46.0 | Feature importance | Standard for model explainability. Tree-based models have optimized algorithms. Essential for health outcome interpretation. | HIGH |

### ML Tracking & Storage

| Technology | Version | Purpose | Why | Confidence |
|------------|---------|---------|-----|------------|
| MLflow | ^2.18.0 | Experiment tracking | Industry standard. 2.18+ has improved SQLite performance. Integrated UI, artifact storage, model registry. | HIGH |
| SQLite | ^3.45.0 | MLflow backend | Zero-config database. Sufficient for single-user research tool. Python stdlib includes sqlite3 module. | HIGH |

### Real-Time Communication

| Technology | Version | Purpose | Why | Confidence |
|------------|---------|---------|-----|------------|
| WebSockets (FastAPI) | Built-in | Training progress | FastAPI native WebSocket support. Use for Optuna trial progress, training metrics. | HIGH |
| python-multipart | ^0.0.9 | File uploads | FastAPI dependency for CSV upload handling. | HIGH |

### Development Tools

| Technology | Version | Purpose | Why | Confidence |
|------------|---------|---------|-----|------------|
| uv | ^0.5.0 | Python package manager | 10-100x faster than pip. Cargo-style lock files. Modern Python tooling standard. Team already using this. | HIGH |
| ESLint | ^9.0.0 | Linting (TS/React) | Standard linter. Flat config is new default. | HIGH |
| Prettier | ^3.3.0 | Code formatting | Auto-formatting. Avoid bikeshedding. | HIGH |
| pytest | ^8.3.0 | Python testing | Standard Python test framework. | HIGH |
| Vitest | ^3.0.0 | Frontend testing | Vite-native test runner. 10x faster than Jest. Uses same config as Vite. | HIGH |

## Alternatives Considered

| Category | Recommended | Alternative | Why Not | Confidence |
|----------|-------------|-------------|---------|------------|
| Backend Framework | FastAPI | Flask | No native async/WebSocket. Would need Flask-SocketIO (more complex). FastAPI auto-generates API docs. | HIGH |
| Backend Framework | FastAPI | Django | Too heavyweight for ML platform. ORM not needed (read-only CSV). Admin panel unnecessary. | HIGH |
| Frontend Build | Vite | Create React App | CRA is deprecated, no longer maintained. Vite is 10-100x faster HMR. | HIGH |
| Frontend Build | Vite | Next.js | SSR/SSG overkill for internal demo. No SEO needs. Adds complexity. | HIGH |
| State Management | TanStack Query + Zustand | Redux Toolkit | Redux is overkill for this scale. TanStack Query handles server state better. | MEDIUM |
| Charting | Recharts | Plotly.js | Plotly has bloated bundle size. Recharts is React-native, better tree-shaking. | MEDIUM |
| Charting | Recharts | D3.js | D3 requires low-level SVG manipulation. Recharts provides high-level API. Faster development. | HIGH |
| Styling | TailwindCSS | CSS Modules | Tailwind faster for prototyping. Better consistency. Smaller bundle with JIT. | MEDIUM |
| ML Tracking | MLflow | Weights & Biases | W&B requires cloud/account. MLflow is local, open-source, sufficient. | HIGH |
| ML Tracking | MLflow | TensorBoard | TB is TensorFlow-centric. MLflow is framework-agnostic, better UI. | HIGH |
| HP Tuning | Optuna | Hyperopt | Optuna has cleaner API, better MLflow integration, more active development. | HIGH |
| HP Tuning | Optuna | Ray Tune | Ray adds infrastructure complexity. Overkill for single-machine tuning. | HIGH |
| Explainability | SHAP | LIME | SHAP has theoretical guarantees (Shapley values), better for publication. LIME is approximation. | MEDIUM |

## Critical Stack Decisions

### Why Python 3.11 (Not 3.12)?

**Decision:** Use Python 3.11, not 3.12
**Rationale:**
- Python 3.12 released Oct 2023; some ML libraries had compatibility issues through 2024
- XGBoost, LightGBM, CatBoost had delayed 3.12 wheel releases
- Python 3.11 is the "stable ML stack" as of early 2025
- 3.11 still gets 10-25% speedup over 3.10 (mostly in startup time, dict operations)
- By late 2025, 3.12 will be safe; revisit then

**Confidence:** HIGH

### Why Vite (Not Next.js)?

**Decision:** Vite + React SPA, not Next.js
**Rationale:**
- Next.js is optimized for public-facing sites needing SSR/SEO
- This is an internal research tool with zero SEO requirements
- Next.js App Router adds complexity without benefits here
- Vite provides faster development (HMR) and simpler mental model
- Deployment is simpler (static files + FastAPI, not Vercel/Node server)

**Confidence:** HIGH

### Why SQLite (Not PostgreSQL)?

**Decision:** SQLite for MLflow backend
**Rationale:**
- Single-user research tool
- Zero setup (no database server to manage)
- Sufficient for experiment tracking (<10K experiments expected)
- MLflow 2.x has optimized SQLite performance
- PostgreSQL would add deployment complexity without benefits
- Team constraint: local-only deployment (no cloud DB)

**Confidence:** HIGH

### Why WebSocket (Not Polling)?

**Decision:** WebSocket for real-time training progress
**Rationale:**
- Optuna trials can run 30-300 seconds each
- Polling would need 1-2 second intervals (wasteful)
- WebSocket provides instant updates (better UX)
- FastAPI has native WebSocket support (no extra libraries)
- Critical for "presentable demo" requirement

**Confidence:** HIGH

### Why TanStack Query + Zustand (Not Redux)?

**Decision:** TanStack Query for server state, Zustand for UI state
**Rationale:**
- Redux is overkill for this scale
- TanStack Query handles server state (API data, caching, refetching) better than Redux
- Zustand is 1KB, simpler API, sufficient for UI state (sidebar open, selected tab)
- Separation of concerns: server state vs UI state
- Less boilerplate than Redux Toolkit

**Confidence:** MEDIUM (could also use Zustand for everything, but TanStack Query is better for long-running operations)

### Why Recharts (Not Plotly)?

**Decision:** Recharts for EDA visualizations
**Rationale:**
- Recharts is React-native (uses React components)
- Smaller bundle size than Plotly.js (~100KB vs ~3MB)
- Sufficient for box plots, violin plots, bar charts, heatmaps
- Plotly has more features (3D, animations) but not needed here
- Better tree-shaking with Vite

**Confidence:** MEDIUM (Plotly would also work but is heavier)

## Installation

### Backend (Python)

```bash
# Ensure Python 3.11 is installed
python --version  # Should be 3.11.x

# Install uv (if not already installed)
curl -LsSf https://astral.sh/uv/install.sh | sh

# Create virtual environment
uv venv --python 3.11

# Activate (macOS/Linux)
source .venv/bin/activate

# Install dependencies
uv pip install \
  fastapi==0.115.6 \
  uvicorn[standard]==0.32.1 \
  pydantic==2.10.4 \
  python-multipart==0.0.20 \
  pandas==2.2.3 \
  numpy==1.26.4 \
  scikit-learn==1.5.2 \
  xgboost==2.1.3 \
  lightgbm==4.5.0 \
  catboost==1.2.7 \
  optuna==4.1.0 \
  mlflow==2.18.0 \
  shap==0.46.0 \
  pytest==8.3.4 \
  python-dotenv==1.0.1

# Save lockfile
uv pip freeze > requirements.lock
```

### Frontend (Node.js)

```bash
# Ensure Node.js 20+ is installed
node --version  # Should be 20.x or 22.x LTS

# Create Vite + React + TypeScript project
npm create vite@latest frontend -- --template react-ts

cd frontend

# Install core dependencies
npm install \
  @tanstack/react-query@5.60.6 \
  zustand@5.0.2 \
  recharts@2.13.3 \
  axios@1.7.9

# Install dev dependencies
npm install -D \
  tailwindcss@3.4.17 \
  postcss@8.4.49 \
  autoprefixer@10.4.20 \
  @types/node@22.10.2 \
  eslint@9.17.0 \
  prettier@3.4.2 \
  vitest@3.0.5

# Initialize Tailwind
npx tailwindcss init -p
```

## Version Notes

### Verified with Training Data (HIGH Confidence)
- FastAPI, React, Vite, Python 3.11, scikit-learn, XGBoost, LightGBM, CatBoost, Optuna, MLflow, SHAP
- These are stable, widely-adopted technologies with strong ecosystems

### Assumed Current (MEDIUM Confidence)
- TanStack Query v5, Zustand v5, Recharts 2.13
- Version numbers based on January 2025 training cutoff
- Libraries are actively maintained; may have minor version bumps by Feb 2025

### Needs Verification (LOW Confidence)
- None identified (all recommendations are based on stable, mature technologies)

## What NOT to Use

### Avoid: Create React App
**Why:** Deprecated, no longer maintained. Replaced by Vite, Next.js, or Remix.

### Avoid: Python 3.12 (for now)
**Why:** Some ML libraries had delayed wheel releases. Use 3.11 until mid-2025.

### Avoid: pip (use uv instead)
**Why:** uv is 10-100x faster, has better dependency resolution, Cargo-style lock files.

### Avoid: Redux (for this project)
**Why:** Overkill for single-user research tool. TanStack Query + Zustand is simpler and sufficient.

### Avoid: PostgreSQL (for MLflow)
**Why:** Adds setup complexity without benefits for single-user tool. SQLite is sufficient.

### Avoid: TensorBoard (for tracking)
**Why:** TensorFlow-centric. MLflow is framework-agnostic, better UI, better artifact storage.

### Avoid: Polling (for training progress)
**Why:** Wasteful for long-running operations. Use WebSocket for real-time updates.

### Avoid: Matplotlib in frontend
**Why:** Cannot render Python plots directly in React. Either:
- Generate static images in backend (bad UX, no interactivity)
- Use Recharts to recreate plots in frontend (better)

### Avoid: Global state for everything
**Why:** Distinguish server state (TanStack Query) from UI state (Zustand). Don't store API data in Zustand.

## Project Structure Recommendations

### Backend (FastAPI)
```
backend/
├── app/
│   ├── main.py              # FastAPI app, CORS, WebSocket
│   ├── api/                 # Route handlers
│   │   ├── data.py          # CSV upload, subsetting
│   │   ├── eda.py           # EDA endpoints
│   │   ├── training.py      # Model training, Optuna
│   │   └── mlflow.py        # MLflow queries
│   ├── core/                # Business logic
│   │   ├── data_loader.py   # pandas operations
│   │   ├── eda.py           # EDA analysis
│   │   ├── models.py        # XGB, LGBM, CB, RF wrappers
│   │   ├── optuna_tuner.py  # Optuna integration
│   │   └── explainer.py     # SHAP, permutation importance
│   ├── models/              # Pydantic schemas
│   │   ├── requests.py      # API request models
│   │   └── responses.py     # API response models
│   └── config.py            # Settings (pydantic-settings)
├── mlruns/                  # MLflow artifact storage
├── data/                    # Uploaded CSV storage
├── tests/                   # pytest tests
└── requirements.txt         # uv pip freeze output
```

### Frontend (React + Vite)
```
frontend/
├── src/
│   ├── App.tsx              # Main app, routing
│   ├── main.tsx             # Entry point, providers
│   ├── api/                 # API client (axios)
│   │   ├── client.ts        # Base axios instance
│   │   └── endpoints.ts     # Type-safe endpoint functions
│   ├── hooks/               # TanStack Query hooks
│   │   ├── useData.ts       # Data loading queries
│   │   ├── useEda.ts        # EDA queries
│   │   └── useTraining.ts   # Training mutations
│   ├── stores/              # Zustand stores
│   │   └── uiStore.ts       # UI state (sidebar, tabs)
│   ├── components/          # React components
│   │   ├── DataUpload.tsx
│   │   ├── EdaDashboard.tsx
│   │   ├── TrainingPanel.tsx
│   │   ├── ResultsView.tsx
│   │   └── charts/          # Recharts wrappers
│   │       ├── BoxPlot.tsx
│   │       ├── BarChart.tsx
│   │       └── Heatmap.tsx
│   ├── types/               # TypeScript types
│   │   └── api.ts           # API response types
│   └── utils/               # Helpers
│       └── websocket.ts     # WebSocket client
├── public/                  # Static assets
└── package.json
```

## Stack Confidence Summary

| Category | Confidence | Reason |
|----------|------------|--------|
| Backend (FastAPI + Python 3.11) | HIGH | Industry standard for ML APIs in 2025 |
| Frontend (React 18 + Vite) | HIGH | Standard modern React setup |
| ML Libraries (XGB, LGBM, CB, sklearn) | HIGH | Battle-tested, stable APIs |
| Tracking (MLflow + SQLite) | HIGH | Standard single-user setup |
| HP Tuning (Optuna) | HIGH | Best Bayesian optimization library |
| Explainability (SHAP) | HIGH | Standard for model interpretation |
| State Management (TanStack Query + Zustand) | MEDIUM | Good choice, but Redux Toolkit also viable |
| Charting (Recharts) | MEDIUM | Good choice, but Plotly also viable |
| Styling (TailwindCSS) | MEDIUM | Popular choice, but CSS Modules also viable |

## Sources & Verification Needs

**Limitation:** WebSearch and WebFetch were unavailable during research. All recommendations based on training data through January 2025.

**Verification needed:**
- Current exact versions of TanStack Query, Zustand, Recharts (as of Feb 2025)
- FastAPI 0.115.x patch version (was 0.115.0 in Dec 2024)
- MLflow 2.18+ (verify if 2.19 or 2.20 released)
- Python 3.12 compatibility status (may be safe by now)

**High confidence areas (no verification needed):**
- FastAPI for ML platforms
- React 18 + Vite for internal tools
- Optuna for HP tuning
- MLflow for experiment tracking
- SHAP for explainability
- WebSocket for real-time progress

**Recommended verification method:**
- Check official GitHub releases for latest stable versions
- Verify Python 3.12 wheel availability for XGBoost, LightGBM, CatBoost

## Next Steps for Roadmap

Based on this stack, recommended phase structure:

1. **Phase 1: Project scaffolding** - Vite + FastAPI setup, dev environment, basic routing
2. **Phase 2: Data pipeline** - CSV upload, pandas loading, year subsetting
3. **Phase 3: EDA foundation** - NULL analysis, basic visualizations (Recharts)
4. **Phase 4: Advanced EDA** - Correlation, feature groups, full chart types
5. **Phase 5: Training infrastructure** - MLflow setup, model wrappers, WebSocket
6. **Phase 6: Optuna integration** - HP tuning, trial logging, progress updates
7. **Phase 7: Explainability** - SHAP, permutation importance, feature ranking
8. **Phase 8: Polish** - UI refinement, error handling, stakeholder-ready demo

This stack supports all requirements without over-engineering.
