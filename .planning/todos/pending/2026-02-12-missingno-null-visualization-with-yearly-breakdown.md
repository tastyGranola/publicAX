---
created: 2026-02-12T00:10:00.000Z
title: Missingno null visualization with yearly breakdown
area: ui
files:
  - frontend/src/components/data/DatasetSummary.tsx
  - backend/app/core/data_service.py
  - backend/app/api/data.py
---

## Problem

The current NULL summary in DatasetSummary is a simple top-10 list of columns with their null percentages as horizontal bars. This doesn't show null *patterns* (which rows are null, correlations between missing columns, etc.). Additionally, null patterns can differ significantly across survey years (2017-2023), but there is no way to compare year-by-year null patterns.

## Solution

- Backend: Use the `missingno` package to generate null visualizations server-side as images (missingno.matrix, missingno.bar, missingno.heatmap)
  - Add endpoint `/api/data/{dataset_id}/null-visualization?type=matrix&year=all`
  - `year=all` for overall view, `year=2017` etc. for per-year view
  - Generate matplotlib figures via missingno, return as base64 PNG or serve as image endpoint
  - Consider sampling for large datasets (missingno on 1.15M rows would be slow — sample ~10K-50K rows)
- Frontend: Replace or augment current NULL Summary section with:
  - Toggle tabs: "Overall" | "2017" | "2018" | "2019" | "2020" | "2023" (only years in loaded dataset)
  - Display missingno matrix plot for selected view
  - Optionally keep the top-10 numeric list as a compact secondary view
- Add `missingno` to backend requirements.txt
