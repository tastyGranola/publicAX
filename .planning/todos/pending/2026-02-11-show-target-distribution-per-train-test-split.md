---
created: 2026-02-11T23:59:23.435Z
title: Show target distribution per train/test split
area: ui
files:
  - frontend/src/components/data/DatasetSummary.tsx
  - backend/app/core/data_service.py
  - backend/app/api/data.py
---

## Problem

After configuring the train/test split (temporal or random), the Dataset Summary only shows the overall target distribution for the entire dataset. The user wants to see the target variable distribution broken down separately for the train set and the test set, so they can verify class balance in both partitions before training.

## Solution

- Backend: After split configuration, compute `target_distribution_train` and `target_distribution_test` in `get_summary()` (apply the split, then do value_counts on each partition)
- Add these fields to `DataSummaryResponse`
- Frontend: In `DatasetSummary.tsx`, show two side-by-side target distribution bar charts (Train / Test) instead of a single one
- Flag if class imbalance ratio differs significantly between train and test
