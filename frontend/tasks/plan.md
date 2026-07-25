# Plan: Facility Analysis (v1)

Spec: `docs/specs/facility-analysis.md`  
Status: awaiting human approval before implement

## Goal

Ship a map-first Facility analysis page on `/verify` that loads live Duribal trips + infrastructure, scores inequality via **demand × nearest-facility distance**, and lets planners toggle **Heatmap | Gradient** and filter by **facility type**.

## Locked product decisions

| Topic | Decision |
|---|---|
| Visual | Heatmap **and** Gradient, switchable toggle |
| Supply | Nearest-facility distance |
| Deps | Add `leaflet.heat` |
| Wheelchair filter | Later (not v1) |
| Gradient cell size | ~500m |
| Distance normalize cap | ~1500m |
| Route | Keep `/verify` |

## Architecture

```
VerifyView (page shell)
    │
    ├── facilityAnalysisApi ──► GET /api/trips/replay
    │                       └──► GET /api/infrastructure
    │
    ├── inequalityScore (pure)
    │     ├── filterByFacilityType / region
    │     ├── nearestDistance(m)
    │     ├── scorePoint / scoreCell
    │     └── buildGradientCells(~500m)
    │
    └── FacilityAnalysisView
          ├── FacilityTypeFilter
          ├── ViewModeToggle (heatmap | gradient)
          ├── RegionFilter (optional, all | mock REGIONS)
          ├── InequalityLegend
          └── FacilityAnalysisMap (Leaflet)
                ├── HeatLayer (leaflet.heat) when mode=heatmap
                ├── Rectangle cells when mode=gradient
                └── Facility markers (selected type, light)
```

### Data flow

1. On mount: fetch trips + infrastructure in parallel.
2. Client filters infra by selected `category` (+ `is_barrier_free !== false`).
3. Optional region filter on trip `destination_dong` / infra `address` (substring match to 구 name).
4. Recompute scores when facility type, region, or raw data changes.
5. Map renders either heat points or gradient rectangles from the same score pipeline.

### Inequality formula (v1)

```
demandNorm   = tripCountInCell / maxTripCountAcrossCells   // gradient
             | 1.0 at each trip point                       // heatmap weight base
distNorm     = min(nearestFacilityMeters, DIST_CAP) / DIST_CAP
score        = demandNorm * distNorm                       // 0..1, hotter = build priority
```

- No nearby facility → treat distance as `DIST_CAP` (max inequality from supply side).
- Cells/points with zero demand → score 0 (do not paint hot empty ocean).

## Implementation order (vertical slices)

### Slice A — Data + scoring foundation
API client + pure nearest-distance / score helpers. Verifiable without UI (console or temporary dump).

### Slice B — Map shell + facility filter + gradient layer
Empty VerifyView becomes map page; facility type changes gradient colors.

### Slice C — Heatmap mode + toggle
Add `leaflet.heat`, wire Heatmap | Gradient toggle, shared legend.

### Slice D — Region filter, states, i18n polish
Region filter, loading/empty/error, KO/EN copy, fit-bounds to data, lint/build.

## Risks & mitigations

| Risk | Mitigation |
|---|---|
| Live data only covers 송정동 / 해운대 | Fit map to available points; empty region message when filter yields no trips |
| `leaflet.heat` + React Strict Mode double-mount | Create/destroy heat layer in `useEffect` cleanup; follow Leaflet + react-leaflet patterns |
| Nearest-facility O(trips × facilities) | v1 sizes are small (~1.3k × ~364); simple loop OK. If slow, pre-index by grid later |
| Restaurant dominates infra (259) | Default facility type to `toilet` (policy-relevant), not restaurant |
| CORS / proxy | Use relative `/api/...` only (Vite proxy already configured) |

## Parallel vs sequential

- Sequential: A → B → C → D (C needs map shell from B).
- Within A: API module and scoring lib can be written in parallel.
- Within D: i18n strings can be prepared while map interactions are wired.

## Verification checkpoints

1. After A: `nearestDistance` + `scoreCell` return sane values for a known toilet vs parking fixture.
2. After B: `/verify` shows gradient; switching toilet → parking changes colors.
3. After C: toggle switches layers without crash; only one mode visible at a time.
4. After D: backend down → error UI; `npm run lint` + `npm run build` pass.

## Out of scope (do not implement)

- Wheelchair status filter
- CSV/PDF export
- New backend aggregation endpoint
- Restoring field-verification form
- Changing Access (`/dashboard/map`) behavior
