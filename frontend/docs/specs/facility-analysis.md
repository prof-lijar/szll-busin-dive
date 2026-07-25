# Spec: Facility Analysis

## Objective

Build a **Facility analysis** page for government / planning staff to see where Duribal (special-needs transport) demand is high but disability-support facilities are scarce — so they can prioritize where to build facilities next.

**User:** Busan municipal / accessibility planning staff  
**Job to be done:** Open the page, pick a facility type, and immediately see inequality on a map (heatmap / gradient) across Busan.

**Product differentiation vs Access (gap grid):**
| | Access (`/dashboard/map`) | Facility analysis (`/verify`) |
|---|---|---|
| Focus | 250m Songjeong gap cells | Busan-wide inequality by **facility type** |
| Visual | Discrete grid choropleth | Heatmap / continuous gradient map |
| Question | “Which cell is a blind spot?” | “Where should we add toilets / parking / elevators next?” |

### Acceptance criteria (v1)

1. Page title / nav label is **Facility analysis** (KO: 시설 분석).
2. Full-bleed Leaflet map shows inequality with a **Heatmap | Gradient** toggle (both modes).
3. User can filter by **facility type**; the inequality layer recomputes for that type.
4. Inequality = high Duribal destination demand + **far nearest facility** of the selected type → higher priority score / hotter color.
5. Wheelchair status filter is **out of scope for v1** (defer).
6. Data comes from live backend:
   - `GET /api/trips/replay?limit=5000`
   - `GET /api/infrastructure?skip=0&limit=1000`
7. Loading / empty / error states are handled.
8. Works in KO and EN via existing i18n.
9. Desktop and mobile map remain usable (pan/zoom; controls don’t block the map).

## Tech Stack

- **Frontend:** React 18, Vite 5, Tailwind 3, Leaflet + react-leaflet (already in app)
- **Backend (existing):** FastAPI on `:5000`; Vite proxies `/api` → `http://localhost:5000`
- **Heatmap:** Leaflet heat layer via **`leaflet.heat`** (approved dependency)
- **Locale:** `LocaleContext` messages under `nav.verify*` / `facilityAnalysisPage` keys

## Commands

```bash
# Frontend (from frontend/)
npm run dev          # http://localhost:4000 — /api proxied to :5000
npm run build
npm run lint
npm run preview

# Backend must be running for live data
# (from repo root / backend — use project’s usual start command)
# Expected APIs:
#   http://127.0.0.1:5000/api/trips/replay?limit=5000
#   http://127.0.0.1:5000/api/infrastructure?skip=0&limit=1000
```

## Project Structure

```
frontend/
  docs/specs/facility-analysis.md   ← this spec
  src/
    api/
      facilityAnalysisApi.js        ← fetch trips + infrastructure
    lib/
      inequalityScore.js            ← demand/supply → cell or point scores
    components/facilityAnalysis/
      FacilityAnalysisMap.jsx       ← Leaflet map + heat/gradient layer
      FacilityTypeFilter.jsx        ← facility type control
      InequalityLegend.jsx          ← color scale legend
    components/verify/VerifyView.jsx  ← page shell (currently empty)
    pages/…                         ← keep routing via App `/verify`
    i18n/LocaleContext.jsx          ← copy for page + filters + legend
```

Tests (if/when added): prefer co-located `*.test.js` next to `lib/inequalityScore.js` for pure scoring logic. No test runner is configured today — do not add Jest/Vitest without asking.

## Code Style

Follow existing frontend patterns: functional components, Tailwind tokens already used in AdminLayout (`--color-*` / teal sidebar), fetch via small `src/api/*` modules, i18n through `useLocale()`.

```jsx
// Good: thin API module + pure scoring
export async function fetchTrips({ limit = 5000 } = {}) {
  const res = await fetch(`/api/trips/replay?limit=${limit}`)
  if (!res.ok) throw new Error("trips fetch failed")
  return res.json()
}

export function scoreCell({ demandCount, nearestFacilityM, facilityCount }) {
  // higher = more inequality / higher build priority
  const demand = normalize(demandCount)
  const supply = normalizeSupply({ nearestFacilityM, facilityCount })
  return clamp01(demand * (1 - supply))
}
```

- Prefer pure functions for scoring (easy to reason about and unit-test later).
- Do not invent new design systems; match current AdminLayout / Map / Citizen map feel.
- Keep Facility analysis visually distinct from Access grid (real geo map, not 250m SVG grid).

## Inequality metric (v1)

**Confirmed direction:** high Duribal demand + low nearby facility supply → higher priority.

### Inputs

| Source | Fields used |
|---|---|
| Duribal trips | `dest_lat`, `dest_lng`, `destination_dong`, `wheelchair_status`, times |
| Infrastructure | `lat`, `lng`, `category`, `is_barrier_free`, `address` |

### Facility type filter (map to API `category`)

| UI type | API `category` |
|---|---|
| Accessible restroom | `toilet` |
| Accessible parking | `parking` |
| Elevator | `elevator` |
| Store (barrier-free) | `store` |
| Restaurant | `restaurant` |

Omit types not present in API (e.g. charging) until backend provides them.

### Scoring approach (v1 — nearest-facility supply)

**Locked decisions (2026-07-25):**
- Visual: **both** heatmap and gradient, switchable via toggle.
- Supply: **nearest-facility distance** (not facility-count-in-radius).
- Dependency: add **`leaflet.heat`**.
- Wheelchair filter: **later** (not v1).

1. **Demand (point):** each trip destination `(dest_lat, dest_lng)`.
2. **Supply (nearest):** for selected facility `category`, distance (meters) from a location to the nearest matching infrastructure point. Farther = worse supply.
3. **Inequality score** (0–1):  
   `score = normalize(demand) * normalize(nearestDistance)`  
   where `normalize(nearestDistance)` rises as distance grows (cap at a max distance, e.g. 1000–1500m, so “no facility nearby” saturates).
4. **Gradient mode:** bin into ~**500m** geo cells; cell demand = trip count in cell; cell supply = distance from cell center to nearest facility of selected type; color by score.
5. **Heatmap mode:** heat points at trip destinations weighted by local inequality (demand intensity × nearest-distance factor for that point). Toggle hides one layer and shows the other.
6. Facility markers (optional, light): show selected-type infrastructure as small markers for context; do not dominate the inequality layer.

### Observed data reality (2026-07-25 local API)

- Trips returned: **1264**, all `destination_dong` = 해운대구 송정동.
- Infrastructure: **364** points; mostly 해운대구; categories: restaurant 259, elevator 43, parking 25, store 21, toilet 16.
- UI still supports **all Busan mock regions** as filters/empty states; regions without points show empty / low-coverage messaging — do not fake city-wide demand.

## UI (v1)

**Layout (inside AdminLayout via `/verify`):**

1. Header title: Facility analysis / 시설 분석.
2. Main canvas: full-height map.
3. Overlay controls (compact, not card-heavy):
   - Facility type filter (required).
   - **Heatmap | Gradient** view toggle (required).
   - Optional region filter (All Busan mock regions + “all”).
   - Legend: low → high inequality / build priority.
4. Optional lightweight readout: selected cell or hover → demand count, nearest facility distance, score (no heavy side dashboard in v1).

**Out of scope for v1:** CSV/PDF export, ranked table as primary UI, field-verification form (removed), editing facilities, auth, wheelchair status filter.

## Testing Strategy

- **Today:** No automated test runner in frontend `package.json`. Verification is manual + `npm run lint` + `npm run build`.
- **Must verify manually:**
  1. Backend up → map loads heat/gradient.
  2. Switch facility type → layer changes (e.g. toilet vs parking).
  3. Backend down → error state, no crash.
  4. Empty region filter → empty/zero-coverage message.
- **Ask first** before adding Vitest/Jest; if approved, unit-test `inequalityScore` only.

## Boundaries

**Always**
- Use Vite `/api` proxy (relative `/api/...` fetch).
- Handle loading / empty / error.
- Keep scoring logic pure and documented in this spec.
- Preserve KO/EN strings in `LocaleContext`.
- Stay within Facility analysis route/canvas; don’t regress Access map.

**Ask first**
- Adding npm dependencies (e.g. `leaflet.heat`).
- Changing backend schemas or adding new aggregation endpoints.
- Changing default grid size / radius constants used in scoring.
- Expanding to export / ranking table / auth.

**Never**
- Commit secrets or `.env` with credentials.
- Fabricate trip/facility points for empty districts without labeling them as demo.
- Reintroduce the old field-verification form into this page without a new spec.
- Duplicate the Access 250m Songjeong grid as this page’s primary UI.

## Success Criteria

- [ ] Planner can open **Facility analysis** and see a Busan map inequality layer driven by live Duribal + infrastructure APIs.
- [ ] Changing **facility type** visibly changes the inequality layer.
- [ ] Hotter / higher-gradient areas correspond to high trip destinations and low supply of that facility type.
- [ ] Page remains empty of the old verification form; map is the primary surface.
- [ ] Lint and production build pass.
- [ ] Behavior matches this spec; deviations update this file first.

## Decisions (locked)

1. Visual: **Heatmap | Gradient toggle** (both modes).
2. Supply model: **nearest-facility distance**.
3. Dependency: **add `leaflet.heat`**.
4. Wheelchair filter: **defer to later**.
5. Gradient cell size default: **~500m** (tunable constant).
6. Nearest-distance normalize cap default: **~1500m** (tunable constant).
7. Always filter infrastructure with `is_barrier_free === true` when field is present.
8. Region filter v1: match trip `destination_dong` / infra `address` against selected mock region label; `"all"` = no region filter.

## Assumptions (locked unless corrected)

1. Audience is government planners; map-first inequality view.
2. Primary visual is map heatmap / gradient toggle (not ranked list).
3. Analysis is higher-level **by facility type**, distinct from Access gap grid.
4. Geography target is all Busan mock regions in UI; live data may be Songjeong-heavy until backend grows.
5. Inequality metric = high demand × far nearest facility (normalized).
6. v1 is frontend computation over existing list APIs (no new backend aggregate endpoint required for MVP).
7. Route stays `/verify` for now (label already Facility analysis); rename path later only if asked.

---

**Phase gate:** Spec decisions locked. Plan → `frontend/tasks/plan.md`. Tasks → `frontend/tasks/todo.md`. Implement only after plan/tasks approval.
