---
created: 2026-02-12T07:38:09.925Z
title: Enhance Missing Data tab with nullity heatmap, group filtering, and more columns
area: ui
files:
  - backend/app/core/visualization_service.py
  - backend/app/api/eda.py
  - frontend/src/components/eda/MissingDataTab.tsx
---

## Problem

The Missing Data tab currently only offers two views (matrix and bar chart) with a fixed top-N-by-null-rate column selection. Three enhancements are needed:

1. **Nullity correlation heatmap**: `msno.heatmap()` measures how strongly the presence/absence of one column predicts the presence/absence of another. This is critical for understanding imputation dependencies — e.g., if two columns are always missing together, they may share the same survey question gate. Currently not exposed.

2. **More columns**: The current cap is 50 (missingno label limit). For the bar chart and heatmap views (which are less label-dense than matrix), higher column counts may be feasible. For heatmap view: 50-column cap is maybe too much, but bar/matrix could support more.

3. **Group/feature filtering**: Currently the Missing Data tab always selects "top N columns by null rate" across the entire dataset. Users should be able to scope the analysis to a specific feature group (e.g., `dia_*`, `cob_*`) or select individual features of interest — similar to how the Feature Groups tab works. This helps researchers focus on their domain-specific columns rather than always seeing the globally highest-null columns.

## Solution

- **Backend**: Add `generate_missing_heatmap(df, n_columns, ...)` method to VisualizationService using `msno.heatmap()`. Add corresponding endpoint `/api/eda/missing-heatmap`.
- **Frontend**: Add "Heatmap" as third toggle option in MissingDataTab alongside Matrix and Bar Chart. Add feature group dropdown and/or multi-select column picker to scope which columns are analyzed.
- **Column limit**: Increase max for bar/matrix views (perhaps 100), reduce heatmap to 30. Or make the limit configurable per view type.
- **Filtering**: Accept optional `feature_group` and/or `columns` list in the MissingDataRequest model to scope the analysis.
