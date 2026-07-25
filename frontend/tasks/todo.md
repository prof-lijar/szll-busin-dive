# Tasks: Facility Analysis (v1)

Spec: `docs/specs/facility-analysis.md`  
Plan: `tasks/plan.md`  
Status: implemented

---

- [x] Task 1: API client for trips + infrastructure
  - Acceptance: `fetchTrips` and `fetchInfrastructure` call `/api/trips/replay` and `/api/infrastructure` with limit/skip; throw on non-OK; return JSON arrays.
  - Verify: With backend up, temporary call from console/dev returns ~1264 trips and ~364 infra; with backend down, fetch rejects cleanly.
  - Files: `src/api/facilityAnalysisApi.js`

- [x] Task 2: Pure inequality scoring (nearest-facility)
  - Acceptance: Helpers compute haversine meters, nearest distance for a category, point/cell scores using `demandNorm * distNorm` with `DIST_CAP ≈ 1500`, and build ~500m gradient cells over data bounds. Zero-demand cells score 0.
  - Verify: Manual/assert fixtures — point next to a toilet scores lower than same demand far from any toilet; empty demand → 0.
  - Files: `src/lib/inequalityScore.js` (constants co-located or `src/lib/inequalityConstants.js`)

- [x] Task 3: Facility analysis map shell + facility type filter + gradient layer
  - Acceptance: `/verify` shows full-height Leaflet map; facility type filter (toilet/parking/elevator/store/restaurant); gradient rectangles colored by score; default type `toilet`; light markers for selected facility type.
  - Verify: Manual — open Facility analysis, see gradient over Songjeong area; switch type to parking and colors/markers update.
  - Files: `src/components/verify/VerifyView.jsx`, `src/components/facilityAnalysis/FacilityAnalysisView.jsx`, `src/components/facilityAnalysis/FacilityAnalysisMap.jsx`, `src/components/facilityAnalysis/FacilityTypeFilter.jsx`, `src/i18n/LocaleContext.jsx` (minimal keys)

- [x] Task 4: Heatmap mode + Heatmap|Gradient toggle (`leaflet.heat`)
  - Acceptance: `leaflet.heat` installed; toggle switches between heatmap (trip points weighted by inequality) and gradient; only one layer active; legend still meaningful.
  - Verify: Manual — toggle both modes; no leftover layer; no console errors on remount.
  - Files: `package.json` / lockfile, `src/components/facilityAnalysis/ViewModeToggle.jsx`, `FacilityAnalysisMap.jsx`, heat layer wrapper component if needed

- [x] Task 5: Region filter, loading/empty/error, i18n, polish
  - Acceptance: Region filter (all + mock Busan `REGIONS`); loading spinner/message; error when API fails; empty when filter yields no trips; KO/EN strings; map fits to available data; controls don’t block map on mobile.
  - Verify: Backend stop → error UI; region with no data → empty message; `npm run lint`; `npm run build`.
  - Files: `src/components/facilityAnalysis/*`, `src/i18n/LocaleContext.jsx`, `VerifyView.jsx` / page wiring as needed

---

**Done when:** All tasks checked, success criteria in the spec are met, plan checkpoints 1–4 pass.
