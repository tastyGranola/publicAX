---
created: 2026-02-12T01:59:38.950Z
title: Fix Feature Groups to show subsetted features with Korean labels
area: ui
files:
  - frontend/src/components/data/DatasetSummary.tsx
  - frontend/src/components/data/ConfigPanel.tsx
  - backend/app/core/codebook_service.py
  - backend/app/core/data_service.py
---

## Problem

The Feature Groups section currently displays all features from the original dataset, not just the features that remain after subsetting (e.g., after NULL threshold filtering or feature group selection). This is misleading because users see feature groups and counts that don't reflect their actual working dataset.

Additionally, the tags on each feature group show 'depth 2' hierarchy info from the codebook, but users want to see '변수 설명' (variable description) instead, which is more meaningful for understanding what each variable represents.

## Solution

1. **Filter to subsetted features only**: After the user applies NULL threshold or selects feature groups, the Feature Groups display should only show features that survived the filtering — not all original columns.
2. **Change tag labels**: Replace the current depth-2 hierarchy tags with '변수 설명' (variable description) from the codebook. This gives researchers immediate context about what each variable measures.
3. Backend may need to return '변수 설명' field from codebook_service alongside feature group metadata.
