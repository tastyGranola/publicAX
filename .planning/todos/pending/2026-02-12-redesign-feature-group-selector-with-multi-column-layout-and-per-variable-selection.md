---
created: 2026-02-12T00:53:05.123Z
title: Redesign feature group selector with multi-column layout and per-variable selection
area: ui
files:
  - frontend/src/components/data/ConfigPanel.tsx
---

## Problem

The current feature group selector in ConfigPanel uses a depth1 > depth2 hierarchy with one row per group, which is space-inefficient and shows unnecessary depth1 information. Users only need depth2 categories. Additionally, when a depth2 group is selected, there is no way to see or individually toggle variables within that subgroup — the entire group is selected as a unit, which is too coarse for researchers who may want to include only specific variables.

## Solution

- Remove depth1 heading rows; display only depth2 categories as selectable items
- Use a multi-column grid layout (e.g., 3-4 columns) instead of single-column list to fit more groups on screen
- When a depth2 checkbox is checked, expand/show the list of individual variables in that subgroup
- Allow per-variable selection: users can uncheck specific variables within a selected group
- Backend: update configure_dataset to accept both group-level and individual column selections (e.g., `feature_groups` for groups + `exclude_columns` or `selected_columns` for fine-grained control)
- Keep the compact display when groups are collapsed; only show variables on expand
