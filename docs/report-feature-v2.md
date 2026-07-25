# Report — Feature v2: Using Every Dataset (Hidden Demand · Building Access · Attractions)

> DIVE 2026 · Busan Facilities Corporation × WillChair
> Delta over v1: commits `fd1baa7` (attractions layer) + `4327ec3` (left nav + two new views)
> Prior docs: `docs/report-v1.md` (F1–F10) · `docs/PRD.md` · `docs/persona-dashboard-user.md`

---

## 0. The v2 Thesis in One Sentence

**"A dashboard that only watched people who travel (v1) now also sees the people who can't — and the buildings they can't climb."**

v1 located blind spots using 43,891 Duriball trips — records of *people who already move*. v2 joins **all 11 provided datasets** and exposes two blind spots that trip data is structurally incapable of seeing:

1. **Hidden demand** — dongs full of disabled and elderly residents whose mobility never materializes into trips (files 08+09)
2. **The vertical barrier** — 9,206 multi-floor buildings without elevators (file 11)
3. (+) **The tourism information vacuum** — accessibility info coverage for 213 Busan attractions (public-API extension data)

Three independent methods, three different datasets — and they all point at **the same Bansong·Banyeo belt**. That triangulation is v2's core persuasive structure.

---

## 1. New Information Architecture — Left Navigation Rail (SideNav)

**What** — A vertical rail on the far left switches between three views: ① Blind-Spot Map (all of v1) ② Hidden Demand ③ Building Access. The header subtitle and the four bottom KPIs swap per view; map-only controls (행정동/격자, gap/cancel overlays, charger dead-zones) appear only on the map view. Styled per `DESIGN-airbnb.md`: lucide glyphs in surface-strong icon circles, ink/muted transparent tabs, and a Rausch underline rule on the active tab.

**Why (problem)** — v1's right-rail tabs (Detail/Ranking/Survey/Matrix) were four angles on *one question*: "where is infrastructure lacking?" The v2 analyses ask different questions entirely ("who never gets to leave home?", "can the buildings even be entered?"). Cramming them into the same tab row would blur the argument.

**Value** — The presentation flow becomes the UI flow: Map (the symptom) → Hidden Demand (the people) → Buildings (the structure). Three clicks complete the argument — extending 김정훈's "3-click" success criterion to view switching.

---

## 2. N1 — Hidden Demand View (left nav ②) · files 08 + 09

### Data pipeline
- **File 08 (registered disabled by age & severity)**: merged-cell report format, 15 monthly sheets — latest (25.12) parsed for per-dong registered disabled, severe-disability, and 65+ counts. Verified: gu total 17,293; 반송2동 2,591 (1,132 severe).
- **File 09 (resident population by 5-year age band)**: full-width spaces, 제-format names (반송제2동), forward-fill structure normalized; latest month (2026.03) — per-dong total and 65+ population. Verified: gu total 371,470.
- Metrics added to `dong_summary.json`:

| Metric | Definition | Meaning |
|---|---|---|
| `disabled_per_1k` | registered disabled ÷ population × 1,000 | disability density |
| `elderly_share` | 65+ ÷ total population | aging level |
| `demand_rate` | wheelchair trips ÷ registered disabled | **demand-expression rate** (trips per person per year) |
| `latent_z` | z(density) + z(aging) − z(expression rate) | **Hidden-Demand Index** |

### The screen
Hidden-Demand Index choropleth (selection + tooltips synced app-wide) + a density-vs-expression scatter (top-left quadrant = hidden demand, dot size = population) + a top-10 latent ranking + an auto-generated per-dong summary sentence (`latent_summary_ko`) + a methodology caveat chip ("trips are destination-based — the per-person rate is an approximation").

### Findings (all enforced by the verify gate)
- **반송2동: the most registered disabled residents in the gu — 2,591, 2.3× the runner-up — yet only 0.86 wheelchair trips per person per year.** One-tenth of 좌4동 (~9/year).
- **Latent ranks 1–4 are 반송2동 · 반송1동 · 반여3동 · 반여2동** — precisely the blind-spot belt from the v1 gap map, in neighborhoods where over 40% of residents are 65+.
- Gu-wide: 59% of registered disabled are 65+, 37% severely disabled — "the overlap of disability and aging" as hard numbers.

### Problems solved / value (personas)
- **Removes a structural blind spot**: trip data cannot see the 66.8% who gave up going out. A dong that looks "low demand" may simply be the one people can't leave — and now the map proves it.
- **김정훈 (Facilities Corp.)**: a pre-built answer to the standing council question "does it still hold per capita?" — 좌4동 (No. 1 in absolute demand) and 반송2동 (No. 1 in latent demand) become a two-pronged defense.
- **박소연 (district office)**: severity-weighted numbers are the language that passes welfare-budget review. "반송2동 — 1,132 severely disabled residents, lowest expression rate in the gu" is a copy-paste sentence for a funding application.
- **정미경 (wheelchair user)**: the neighbors who stopped booking rides finally become visible in the statistics.

---

## 3. N2 — Building Access View (left nav ③) · file 11

### Data pipeline
- **File 11 (building ledger 표제부, 22,806 buildings)**: filter to primary buildings (22,188) → extract 법정동 from the parcel address → aggregate `floors ≥ 3 AND passenger elevators = 0` → `building_access.json` (per-법정동 totals, no-elevator counts/percentages, use-type breakdown, plus a 법정동→행정동 mapping for narrative cross-links).
- Honest handling of a coordinate-less ledger: **no map is drawn.** The data renders as per-법정동 bars with an explicit caveat chip. (No fake precision for judges to attack in Q&A.)

### Findings (all enforced by the verify gate)
- **Of 11,020 primary buildings with 3+ floors, 9,206 (83.5%) have no elevator.**
- **반송동 97.7% · 반여동 94.7%** — a third, fully independent piece of evidence against the same belt.
- By use: detached housing 4,670 · apartment housing 2,617 · neighborhood commercial 1,471 · **elderly/childcare facilities (노유자시설) 64**.

### The screen
KPI band (11,020 / 9,206 / 83.5% / 64) + per-법정동 bar ranking (covered 행정동 listed under each name) + use-type stacked bar + an "it overlaps the blind-spot map" narrative card + three policy-proposal cards.

### Problems solved / value (personas)
- **The second structural blind spot**: facility counts only measure public infrastructure. When the building stock itself is the barrier, anything above the second floor is a city that doesn't exist for a wheelchair.
- **The single sharpest fact**: **64 노유자시설 — facilities built *for* the elderly and children — have 3+ floors and no elevator.** That is 박소연's audit-proof priority list for the elevator-installation subsidy program, ready as printed.
- **이수민 (WillChair)**: in a belt where vertical access is impossible, converting ground-floor stores is the only viable path — a sales argument that plugs directly into the survey-priority feature (F8).
- **Triangulation complete**: gap map (trips) × hidden demand (population) × vertical barrier (buildings) — three different datasets indict the same neighborhoods by three different methods. "Not a coincidence — a structure." That is the argument aimed at the 20-point creativity criterion.

---

## 4. A1 — Attractions Accessibility Layer (map-view toggle) · public-API extension data

**What** — 213 Busan attractions collected from the public tourism API (`AttractionService`) via `fetch_busan_data.py` → `attractions.json`, rendered as a toggleable map layer. Tooltips show name, address, and **accessibility info availability** (♿ available / ❌ not available), with per-feature accessibility badges.

**Why (problem)** — The provided datasets cover *daily-life* accessibility (restaurants, restrooms, parking). But outings also mean leisure — and in a tourism city like Busan, the information vacuum about "places worth going" is the tourism version of the 93.7% restaurant vacuum.

**Value** — (a) overlaying attractions on the demand heatmap instantly shows how few destinations are *confirmed* wheelchair-accessible; (b) voluntarily joining an external public API demonstrates extensibility beyond "we used what we were given"; (c) it seeds the tourism edition of WillChair's SaaS vision (barrier-free travel courses).

*Limitations (stated honestly)*: only 17 of the 213 attractions fall inside Haeundae-gu, so the layer is excluded from dong-level analytics — it serves overlay/storytelling purposes only. The accessibility field also records *information availability*, not a field-verified audit.

---

## 5. Verification & Data Rules (v2 delta)

- **13 new assertions** added to `verify_outputs.py`, all PASS: 17,293 / 6,467 / 반송2동 2,591 · 1,132 / 371,470 / 11,020 / 9,206 / 83.5% / 반송동 97.7% / 반여동 94.7% / 반송2동 latent_rank ≤ 3, etc.
- Every new output is a dong- or 법정동-level **aggregate** — no individual-level records (population and registration statistics are officially published data).
- File 10 (총괄표제부) deliberately unused: it is a summary of file 11 and marked reference-only by the organizers — the Q&A answer is ready.

## 6. Dataset Usage Matrix (as of v2)

| # | Dataset | v1 | v2 | Role |
|---|---|---|---|---|
| 01 | Duriball mobility demand | ✅ | ✅ | every demand metric + expression-rate numerator |
| 02 | Commercial registry (restaurants) | ✅ | ✅ | BF-coverage denominator, survey priority |
| 03 | Barrier-free stores | ✅ | ✅ | supply layer, coverage |
| 04–07 | Restrooms / parking / chargers / elevators | ✅ | ✅ | supply layer, F9 |
| 08 | Registered disabled statistics | — | ✅ **N1** | Hidden-Demand Index denominator, severity weighting |
| 09 | Resident population | — | ✅ **N1** | density, aging |
| 10 | Building ledger summary | — | reference-only (deliberate) | — |
| 11 | Building ledger per-building | — | ✅ **N2** | vertical barrier |
| +α | Busan tourism API | — | ✅ **A1** | attractions accessibility layer |

## 7. Updated Presentation Storyline (with v2)

1. **Hook**: "Duriball gets you there. But can you get out of the van?" (v1)
2. **Q1–Q4**: gap map → 좌4동, 283 trips per facility (v1)
3. **The twist (v2)**: "But some people never appear on this map at all" → Hidden Demand view: 반송2동 — most disabled residents, lowest per-person mobility
4. **The structure (v2)**: Building Access view: same belt, 97.7% of multi-floor buildings without elevators — *three datasets, one neighborhood*
5. **Closing**: facilities for 좌4동 (expressed demand); elevators, chargers, and surveys for 반송·반여 (hidden demand) — the priorities were set by the data, not by us.
