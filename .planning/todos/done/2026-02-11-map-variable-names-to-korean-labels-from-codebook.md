---
created: 2026-02-12T00:00:00.000Z
title: Map variable names to Korean labels from codebook
area: ui
files:
  - data/location_codebook_v2.11.xlsx
  - frontend/src/components/data/ConfigPanel.tsx
  - frontend/src/components/data/DatasetSummary.tsx
  - backend/app/core/data_service.py
  - backend/app/api/data.py
---

## Problem

The platform currently displays raw variable names (e.g., `dia_04z1`, `cob_01z1`) which are meaningless to researchers without cross-referencing a separate codebook. The file `data/location_codebook_v2.11.xlsx` contains:

- `변수통합` — the raw variable name (maps to dataset column names)
- `변수설명` — human-readable Korean description of the variable
- `자료유형1(1depth)` — top-level category (e.g., 기본정보, 건강행태)
- `자료유형2(2depth)` — sub-category (more specific grouping)

Two improvements needed:
1. **Variable labels**: Wherever variable names are shown in the UI (target selector, column lists, NULL summary, etc.), display `변수설명` alongside or instead of raw names
2. **Feature group mapping**: Replace the current prefix-based grouping (`dia_`, `cob_`, etc.) with the actual `자료유형1(1depth)` and `자료유형2(2depth)` categories from the codebook, which are the semantically correct groupings

## Solution

- Backend: Load codebook at startup, create lookup dicts: `var_name → 변수설명`, `var_name → (1depth, 2depth)`
- Add a `/api/data/{dataset_id}/codebook` endpoint or include labels in existing responses
- Rework `get_column_prefixes()` to use codebook 1depth/2depth instead of string prefix splitting
- Frontend: Update ConfigPanel feature groups to show 1depth/2depth hierarchy
- Frontend: Show `변수설명` in target dropdown, NULL summary, and anywhere column names appear
