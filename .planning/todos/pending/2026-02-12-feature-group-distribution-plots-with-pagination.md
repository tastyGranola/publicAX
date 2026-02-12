---
created: 2026-02-12T00:05:00.000Z
title: Feature group distribution plots with pagination
area: ui
files:
  - frontend/src/components/data/DatasetSummary.tsx
  - frontend/src/components/data/ConfigPanel.tsx
  - backend/app/core/data_service.py
  - backend/app/api/data.py
---

## Problem

Currently, feature groups are listed as static chips showing prefix and column count. There is no way to inspect the actual distribution of individual features within a group. Researchers need to quickly preview value distributions when deciding which feature groups to include.

## Solution

- When user clicks on a feature group (in DatasetSummary or ConfigPanel), expand/open a panel showing distribution plots for each feature in that group
- Display up to 20 plots per page (small bar charts or histograms depending on dtype)
- If the feature group has more than 20 features, add pagination controls (Previous / Next page, page indicator like "1 of 3")
- Backend: Add endpoint `/api/data/{dataset_id}/group-distributions?prefix=dia_&page=1&page_size=20` returning value_counts or histogram bins for each feature in the group
- Frontend: Render as a grid of compact distribution mini-charts (auto-detect categorical → bar chart, continuous → histogram)
- Keep it lightweight — only fetch when user clicks to expand, not upfront
