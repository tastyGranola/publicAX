# Phase 2: Exploratory Data Analysis - Context

**Gathered:** 2026-02-12
**Status:** Ready for planning

<domain>
## Phase Boundary

Interactive EDA dashboard for Korea Community Health Survey data. Users can explore data quality (NULL patterns), distributions (per-column and per-group), and feature correlations — all scoped to the dataset configured in Phase 1's Data Pipeline. Creating preprocessing logic or training models are separate phases.

</domain>

<decisions>
## Implementation Decisions

### Page layout & navigation
- Tabbed sections: separate tabs for Missing Data, Distributions, Correlations, Feature Groups — one section visible at a time
- EDA operates on the dataset already configured in the Data Pipeline (Phase 1) — selected years, target variable, feature groups
- Users can temporarily override the Data Pipeline config for exploration without modifying the original config

### Missing data visualization
- Use `missingno` Python package on the backend to render NULL visualizations
- Sort data by `examin_year` so year-based patterns in feature availability are visible
- Render both the missingno matrix view (nullity pattern sorted by year) and bar chart (NULL counts per column)
- Output as static images (PNG/SVG) sent to frontend
- Scope to features from the configured Data Pipeline subset only (not all 663 columns)
- Default to top 50 columns with highest NULL %, with adjustable slider for N

### Feature group exploration
- Dropdown selector for feature groups by column prefix (dia_*, cob_*, ara_*, etc.)
- Two-level display: group summary stats at top, expandable per-column distributions below
- Auto-detect chart type: categorical columns → bar charts, continuous columns → histograms/box plots
- Toggle option to overlay target class split on distributions (default: overall distribution, toggle to split by target)

### Correlation analysis
- Correlation scoped to the currently selected feature group (not all columns at once)
- Threshold slider to filter pairs by |r| (e.g., show only |r| > 0.5)
- Heatmap includes the target variable as an extra row/column for direct feature-target correlation
- Separate ranked bar chart showing features ordered by correlation with target — feature selection aid
- User-selectable correlation method: Pearson, Spearman, or Kendall via dropdown
- Heatmap rendered as static image from backend (seaborn/matplotlib) — consistent with missingno approach

### Claude's Discretion
- Chart interactivity level per chart type (hover tooltips, click behavior)
- Charting library choice (Recharts, Plotly, or other) for frontend-rendered charts
- Loading skeletons and error state handling
- Exact tab naming and ordering
- Chart sizing, spacing, and color palettes

</decisions>

<specifics>
## Specific Ideas

- missingno package specifically requested for NULL visualization — not a custom implementation
- Year-sorting in missingno matrix is critical: researcher wants to see which features exist in which survey years at a glance
- Backend-rendered static images (matplotlib/seaborn/missingno) preferred over interactive JS charts for the analytical views (missing data, correlations)
- All EDA views work on the Data Pipeline subset, not raw full dataset

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 02-exploratory-data-analysis*
*Context gathered: 2026-02-12*
