# Feature Landscape

**Domain:** ML Experiment Tracking Platform
**Researched:** 2026-02-11
**Confidence:** MEDIUM (based on training knowledge of MLflow, W&B, Neptune; web verification unavailable)

## Table Stakes

Features users expect. Missing = product feels incomplete.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| **Experiment List View** | Users need to see all experiments at a glance | Low | Tabular view with filtering, sorting, search |
| **Run Comparison** | Core value proposition of experiment tracking | Medium | Side-by-side comparison of metrics, parameters, results |
| **Metrics Logging & Display** | Essential for tracking model performance | Low | Support scalars (accuracy, loss), time-series, step-based |
| **Parameter Tracking** | Must record hyperparameters for reproducibility | Low | Display params alongside metrics in UI |
| **Run Status Tracking** | Users need to know if experiment is running/failed/complete | Low | Status indicators: running, completed, failed, queued |
| **Artifact Storage** | Model files, plots, datasets need persistent storage | Medium | File upload/download, preview for images/plots |
| **Search & Filter** | Find experiments by name, params, metrics, tags | Medium | Query builder or text-based search |
| **Metric Visualization** | Line charts for training curves (loss over epochs) | Low | Standard charting library integration |
| **Run Metadata** | Timestamp, duration, user, environment info | Low | Auto-capture system metadata |
| **Run Deletion/Archiving** | Clean up failed/old experiments | Low | Soft delete preferred over hard delete |
| **Basic Authentication** | Protect sensitive research/models | Medium | At minimum, single-user mode or simple auth |
| **Reproducibility Info** | Code version, environment, seed tracking | Medium | Git hash, dependencies, random seeds |

## Differentiators

Features that set product apart. Not expected, but valued.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| **Real-Time Progress Updates** | See training progress without page refresh | Medium | WebSocket for live metrics streaming (project already has this) |
| **Domain-Specific EDA Integration** | Built-in EDA for health survey data (NULL analysis, distributions) | Medium-High | Specialized for tabular data classification use case |
| **Automated Feature Importance Comparison** | Compare SHAP, permutation, correlation, MI in single view | Medium | Aggregates multiple importance methods automatically |
| **Year Subsetting for Temporal Data** | Filter survey data by year without reprocessing | Low-Medium | Specific to time-series survey datasets |
| **Configurable Target Variable** | Switch disease targets without code changes | Low | UI dropdown for target selection (project has this) |
| **Feature Group Filtering** | Select features by column prefix (dia_*, mov_*) | Low-Medium | Domain-specific for structured survey columns |
| **Optuna Integration Dashboard** | Visualize HP tuning trials alongside experiments | Medium | Show parallel coordinates, importance, optimization history |
| **Imputation Strategy Comparison** | Compare different imputation approaches visually | Medium | Track which imputation method per experiment |
| **Multi-Model Ensemble Tracking** | Track ensemble combinations and voting strategies | High | Advanced: track model combinations as experiments |
| **Automated NULL Threshold Analysis** | Recommend feature filtering thresholds based on NULL % | Medium | Data quality automation specific to survey data |
| **Cross-Year Model Performance** | Compare model trained on year X tested on year Y | Medium | Temporal generalization analysis for longitudinal data |
| **Feature Correlation Heatmaps** | Interactive correlation matrices in UI | Low-Medium | Common in notebooks, rare in experiment platforms |
| **Data Version Tracking** | Track which data subset/preprocessing each run used | Medium | Link experiment to data snapshot or transform pipeline |
| **Run Annotations/Notes** | Add comments explaining why experiment succeeded/failed | Low | Collaboration feature for team insights |
| **Metric Alerts/Notifications** | Alert when metric crosses threshold | Medium | Optional: email/Slack when accuracy > 0.9 |

## Anti-Features

Features to explicitly NOT build. Common mistakes in this domain.

| Anti-Feature | Why Avoid | What to Do Instead |
|--------------|-----------|-------------------|
| **Built-in Jupyter Notebooks** | Scope creep; hard to maintain; users prefer external notebooks | Provide data export for notebook analysis; link to notebooks via metadata |
| **Custom ML Training Loop** | Not a training framework; should integrate, not replace | Support MLflow/standard logging APIs; remain framework-agnostic |
| **Complex RBAC for Single User** | Over-engineering for demo/research context | Simple or no auth for initial version; defer to post-MVP |
| **Real-Time Collaboration Editing** | Complex (conflict resolution, OT/CRDT); low ROI for experiments | Async collaboration (comments, sharing) sufficient |
| **Distributed Training Orchestration** | Not an orchestrator like Kubernetes/Ray; different domain | Log results from distributed runs, don't orchestrate them |
| **Model Serving/Deployment** | Deployment is separate concern; better tools exist | Export models for external serving; don't build API gateway |
| **Auto-ML/Hyperparameter Search** | You're tracking Optuna, not replacing it | Integrate with Optuna; visualize results; don't implement search algorithms |
| **Data Labeling/Annotation Tools** | Different product category (Labelbox, Prodigy) | Assume labeled data exists; focus on post-training analysis |
| **Experiment Scheduling/Queue** | Adds complexity; users often use external orchestration | Support run status tracking, not scheduling |
| **Version Control for Code** | Git exists; don't rebuild it | Track Git hash, link to repo, assume code versioning external |
| **Custom Visualization DSL** | Over-engineered; standard charts sufficient | Use Plotly/Recharts; allow custom plots via artifact upload |
| **Heavy Model Interpretability Tools** | SHAP/LIME are heavy; better as integrations | Allow upload of SHAP plots, don't compute in platform |

## Feature Dependencies

```
Core Infrastructure (must exist first):
├── Experiment Storage (database/MLflow backend)
├── Run Metadata Schema
└── Basic Authentication

Tier 1 (MVP essentials):
├── Experiment List View
│   ├── Search & Filter
│   └── Run Status Tracking
├── Metrics Logging & Display
│   └── Metric Visualization
├── Parameter Tracking
└── Artifact Storage

Tier 2 (Enhances core value):
├── Run Comparison
│   ├── Metrics Logging (depends on Tier 1)
│   └── Parameter Tracking (depends on Tier 1)
├── Real-Time Progress Updates
│   └── Metrics Logging (depends on Tier 1)
└── Reproducibility Info

Tier 3 (Domain-specific differentiation):
├── Domain-Specific EDA Integration
│   ├── Artifact Storage (depends on Tier 1)
│   └── Data Version Tracking
├── Automated Feature Importance Comparison
│   └── Artifact Storage (depends on Tier 1)
├── Optuna Integration Dashboard
│   ├── Metrics Logging (depends on Tier 1)
│   └── Run Comparison (depends on Tier 2)
├── Year Subsetting for Temporal Data
│   └── Data Version Tracking
└── Feature Group Filtering
    └── Reproducibility Info (depends on Tier 2)

Tier 4 (Polish & collaboration):
├── Run Annotations/Notes
├── Cross-Year Model Performance
│   └── Run Comparison (depends on Tier 2)
└── Metric Alerts/Notifications
    └── Real-Time Progress Updates (depends on Tier 2)
```

## MVP Recommendation

For MVP, prioritize:

### Must-Have (Table Stakes)
1. **Experiment List View** - Can't be an experiment platform without seeing experiments
2. **Metrics Logging & Display** - Core value: track accuracy, loss, F1, etc.
3. **Parameter Tracking** - Record hyperparameters (learning_rate, n_estimators, etc.)
4. **Run Status Tracking** - Show running/completed/failed states
5. **Basic Artifact Storage** - Save plots (confusion matrix, ROC curve, feature importance)
6. **Metric Visualization** - Line charts for loss curves, bar charts for final metrics
7. **Search & Filter** - Find experiments by name or metric values

### Should-Have (Quick Wins)
8. **Real-Time Progress Updates** - Project already has WebSocket; leverage it
9. **Run Comparison** - High value: compare 2-3 runs side-by-side
10. **Year Subsetting UI** - Already in workflow; expose in UI
11. **Configurable Target Variable** - Project already supports this

### Nice-to-Have (Differentiators)
12. **Automated Feature Importance Comparison** - Aggregates SHAP, permutation, correlation, MI
13. **Optuna Integration Dashboard** - Visualize HP tuning trials
14. **Feature Group Filtering** - Column prefix selection

Defer to post-MVP:
- **Run Annotations/Notes** - Collaboration feature; defer until multi-user need confirmed
- **Data Version Tracking** - Complex; requires dataset snapshot infrastructure
- **Metric Alerts** - Nice polish but not core value
- **Cross-Year Model Performance** - Research feature; defer to Phase 2
- **Feature Correlation Heatmaps** - Can be static image artifact initially
- **Multi-Model Ensemble Tracking** - Advanced feature; low demand initially
- **Imputation Strategy Comparison** - Can track manually in parameters for MVP

## Feature Categorization by User Journey

### Discovery Phase ("What experiments did I run?")
- Experiment List View (table stakes)
- Search & Filter (table stakes)
- Run Status Tracking (table stakes)

### Analysis Phase ("Why did this run perform better?")
- Run Comparison (table stakes)
- Metrics Logging & Display (table stakes)
- Parameter Tracking (table stakes)
- Metric Visualization (table stakes)

### Deep Dive Phase ("What's happening inside this model?")
- Artifact Storage (table stakes)
- Automated Feature Importance Comparison (differentiator)
- Domain-Specific EDA Integration (differentiator)
- Optuna Integration Dashboard (differentiator)

### Reproducibility Phase ("Can I recreate this result?")
- Reproducibility Info (table stakes)
- Data Version Tracking (differentiator)
- Year Subsetting UI (differentiator)
- Feature Group Filtering (differentiator)

### Collaboration Phase ("Share findings with team")
- Run Annotations/Notes (differentiator)
- Basic Authentication (table stakes)
- Metric Alerts (differentiator)

## Research-Specific Features (For Health Survey Classification)

These features are specialized for the Korea Community Health Survey use case:

| Feature | Why Valuable for Research | Complexity |
|---------|---------------------------|------------|
| **NULL % by Feature Group** | Survey data has structured missing patterns | Low |
| **Year-over-Year Metric Comparison** | Survey conducted annually; trends matter | Medium |
| **Disease Target Switching** | Researchers try multiple outcomes (diabetes, hypertension) | Low |
| **Categorical Feature Distribution** | Survey has many categorical features | Low |
| **Feature Prefix Grouping** | Column naming convention (dia_*, mov_*, etc.) | Low |
| **Imputation Impact Analysis** | Compare model performance pre/post imputation | Medium |
| **Sample Size Tracking** | Track N after filtering by NULL threshold | Low |
| **Class Imbalance Metrics** | Disease diagnosis often imbalanced (10% positive) | Low |

## Platform Comparison Context (Training Knowledge Only)

**Confidence: LOW** - Cannot verify current features without web access

Based on training knowledge (pre-January 2025):

| Feature Category | MLflow | Weights & Biases | Neptune.ai | TensorBoard |
|------------------|--------|------------------|------------|-------------|
| Experiment Tracking | Core feature | Core feature | Core feature | Limited |
| Real-Time Updates | No (refresh page) | Yes (WebSocket) | Yes | Limited |
| Hyperparameter Viz | Basic | Advanced (sweeps) | Advanced | Basic |
| Model Registry | Yes | Yes | Yes | No |
| Collaboration | Limited | Strong (teams) | Strong | Weak |
| Self-Hosted | Yes | Enterprise only | Enterprise only | Yes |
| API Integration | Python, R, Java | Python, JS | Python | Python |
| Cost | Free (OSS) | Free tier + paid | Free tier + paid | Free (OSS) |

**Note:** This project uses MLflow backend with custom React UI, combining MLflow's storage with W&B-style real-time updates.

## Sources

**Confidence Assessment:**
- Table Stakes features: MEDIUM confidence (standard across all platforms per training knowledge)
- Differentiators: HIGH confidence for project-specific features (derived from project context)
- Differentiators: LOW confidence for platform comparison (no web verification available)
- Anti-Features: MEDIUM confidence (based on common platform overreach patterns)
- Research-Specific: HIGH confidence (directly from project requirements)

**Sources (Training Knowledge):**
- MLflow documentation (as of training cutoff, January 2025)
- Weights & Biases documentation (as of training cutoff)
- Neptune.ai documentation (as of training cutoff)
- Project context provided in research request

**Gaps Requiring Verification:**
- Current feature sets of MLflow, W&B, Neptune (2026 versions)
- Emerging ML experiment platform features (post-training)
- Industry standard expectations (post-2024)

**Recommendation:** Verify table stakes list against current MLflow/W&B documentation during implementation phase. The domain-specific differentiators (EDA, feature importance, year subsetting) are high-confidence based on project requirements.
