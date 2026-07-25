# Plan: List-first Facility Analysis

Intent: confirmed interview (2026-07-25) — government decision aid for places disabled people already go that lack facilities.

Status: awaiting human approval before implement

## Goal

Reshape Facility analysis so planners get a **ranked shortlist** (“add X here first”) within ~30 seconds. Map becomes secondary and highlights the selected row.

## Locked decisions

| Topic | Decision |
|---|---|
| Primary UI | Priority shortlist (place + facility to add + why) |
| Secondary UI | Gradient map; highlight + flyTo on row select |
| Heatmap toggle | **Remove** (one map style: gradient) |
| Ranking | Existing score: `demandNorm × distNorm(nearest)` |
| Scope of places | Only cells with Duribal destination demand (`demandCount > 0`) |
| Top N | **10** |
| Place label | Most common `destination_dong` in cell (fallback address / zone id) |
| Out of scope | PDF/export, charts dashboard, wheelchair filter |

## Target layout

```text
┌─────────────────┬──────────────────────────────┐
│ Type · Region   │                              │
├─────────────────┤         Gradient map         │
│ Priority list   │     (highlight selected)     │
│ #1 Place · Add  │                              │
│    Why: trips · │                              │
│    nearest Xm   │                              │
└─────────────────┴──────────────────────────────┘
```

## Architecture

```
FacilityAnalysisView
  ├── filters (type, region)
  ├── buildInequalityLayers (existing)
  ├── buildPriorityShortlist (new, pure)
  ├── PriorityShortlist (new) ──onSelect──┐
  └── FacilityAnalysisMap (gradient only)◄┘ selectedId
```

## Implementation order

1. **TDD shortlist helper** — `buildPriorityShortlist` in `inequalityScore.js` + tests  
2. **PriorityShortlist UI** — ranked rows wired to filters  
3. **Layout + map sync** — list|map split; highlight/flyTo; remove heatmap toggle/HeatLayer usage  
4. **i18n + verify** — KO/EN; `npm test`; `npm run build`

## Files

| Action | Path |
|---|---|
| Edit | `src/lib/inequalityScore.js` |
| Edit | `src/lib/inequalityScore.test.js` |
| Add | `src/components/facilityAnalysis/PriorityShortlist.jsx` |
| Edit | `src/components/facilityAnalysis/FacilityAnalysisView.jsx` |
| Edit | `src/components/facilityAnalysis/FacilityAnalysisMap.jsx` |
| Edit | `src/i18n/LocaleContext.jsx` |
| Delete | `ViewModeToggle.jsx`, `HeatLayer.jsx` (unused after toggle removal) |

## Verification

- `/verify` shows actionable top-10 list without needing the map first  
- Facility type change updates list + map  
- Row click focuses map on that zone  
- No-trip region → empty state  
- Tests + build pass

## Out of scope

PDF/CSV export, chart dashboards, wheelchair filter, Access gap-grid changes, inventing demand where no Duribal trips exist.
