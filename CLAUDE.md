# CLAUDE.md — DIVE 2026 Hackathon: Busan Accessibility Blind-Spot Dashboard

## Context — READ THIS FIRST

We are hackathon participants at **DIVE 2026 (Busan, 2026.07.25–26, BEXCO)**. The challenge is set by **부산시설공단 (Busan Facilities Corporation) × 윌체어 (WillChair)**. **Time is extremely short — bias toward working results over perfect architecture.**

> **IMPORTANT: We are building from scratch on the `lidev` branch.** Ignore any pre-existing code in `backend/`, `frontend/`, `scripts/`, etc. — do not reference, extend, or preserve legacy features unless explicitly asked. The source of truth for what to build is `docs/jobs-to-be-done.md`, `docs/project-asit-tobe.pdf`, and this file.

### Required reading before implementing anything

| Doc | Use it for |
|---|---|
| **`docs/PRD.md`** | WHAT to build: feature list (P0/P1/P2) with acceptance criteria, metric definitions (외출완성지수/gap score), screen layout (IA), tech choices, demo script. Every feature/logic decision must trace back to a PRD requirement ID (F1–F11). |
| **`docs/persona-dashboard-user.md`** | WHO it's for: when making UX/copy/priority trade-offs, decide as the persona would (김정훈 needs screenshot-ready maps; 박소연 needs copy-pasteable evidence; 이수민 needs survey-priority lists). Check the pain-point → feature mapping table before adding or cutting anything. |
| **`DESIGN-airbnb.md`** (repo root) | **HOW it looks — this is our design system.** Use its color tokens (primary `#ff385c`, ink/body/muted grays, surface colors), typography scale, radii (pill search bars, ~14px cards, soft corners everywhere), and overall warm/clean-white-canvas feel for ALL UI work. Do not invent ad-hoc colors or styles; pull from these tokens. Adapt semantic colors for the map (e.g. gap-score choropleth reds can key off the primary ramp) while keeping chrome/UI strictly on-system. |

## The Problem (one paragraph)

Busan operates 232 "Duriball" (두리발) special transport vehicles for the mobility-impaired. Transport gets a wheelchair user TO a destination — but there's no data on whether the destination area has ramps, accessible restrooms, parking, elevators, or charging stations. In Haeundae-gu, only **321 of 5,095+ restaurants (6.3%)** have confirmed accessibility info; **93.7% is an information vacuum**. Budget exists (₩125.5T welfare budget) — what's missing is **data showing WHERE and HOW MUCH is needed**.

## The 4 Questions We Must Answer (Q1–Q4)

1. **Q1 — Demand**: Where is transportation-vulnerable mobility demand highest? (from Duriball trip destinations)
2. **Q2 — Supply**: Is barrier-free infrastructure sufficient around those destinations?
3. **Q3 — Blind spots**: Where is infra lacking *relative to demand*? (demand ÷ supply mismatch)
4. **Q4 — Priority**: Which areas/facilities should Busan City / 부산시설공단 / WillChair improve first?

## Required Deliverables

1. Demand-vs-infra imbalance analysis (report-quality)
2. **Blind-spot map** by 행정동 (admin dong) and/or grid (e.g. 500m)
3. Priority-ranked improvement areas & facility types (budget-allocation evidence)
4. **Web dashboard** (map + charts) — this is the main artifact
5. Actionable policy/service proposals

## Evaluation Criteria (100 pts) — optimize for these

| Criterion | Pts | What judges look for |
|---|---|---|
| Data-driven problem solving | **30** | Actually JOIN demand + infra data → meaningful insight |
| Problem definition | 20 | Understand the demand/infra imbalance precisely |
| Creativity / differentiation | 20 | Beyond simple map-plotting: new analysis angle or service idea |
| Implementation completeness | 20 | Dashboard/map/model usable in the real world |
| Presentation & teamwork | 10 | Clear logic in Q&A |

**Special requirements from the organizers:** (a) MUST use demand data + infra data *together*; (b) MUST include map or dashboard visualization; (c) MUST include improvement proposals actually usable by 부산시설공단/지자체/WillChair; (d) data-driven **priority ranking** valued over pure ideas.

## Datasets — `docs/datasets/` (all Haeundae-gu samples)

| # | File | Read this sheet | Rows | Key columns |
|---|---|---|---|---|
| 01 | 두리발 이동수요 (2025.03–2026.03) | `Sheet2` | 43,891 | 접수/예약/배차/승차/하차/취소시간, 목적지주소, **목적지행정동**, **목적지X좌표(=위도!), 목적지Y좌표(=경도!)**, 휠체어여부 |
| 02 | 상가(상권)정보 — 음식점 | `해운대구_음식점` | 5,147 | 상호명, 업종 분류, **행정동명**, 도로명주소, **경도, 위도** |
| 03 | 무장애가게 (WillChair) | `5.무장애 가게 리스트` | 321 | 상호명, 업종, 행정동명, 위도/경도 + **12 Y/N accessibility flags**: 일층, 경사로, 입구턱, 입구무턱, 테이블석, 화장실턱, 화장실무턱, 장애인화장실, 엘리베이터, 주차장, 장애인주차장, 테이크아웃 |
| 04 | 장애인 화장실 | `04.장애인 화장실 리스트` | 310 | 시설물명, 소재지 주소, **행정동**, 위도/경도, code `dis_restroom` |
| 05 | 장애인 주차장 | `04.장애인 주차장 리스트` | 348 | same 7-col shape, code `dis_parking` |
| 06 | 휠체어 충전소 | `04.휠체어 충전소 리스트` | **16** | same shape, code `wc_charging` — scarcity itself is a finding |
| 07 | 장애인용 승강기 | `04.장애인용 승강기 리스트` | 584 | same shape, code `dis_elevator` |
| 08 | 장애인 연령·정도별 등록현황 | 15 monthly sheets `24.10`…`25.12` | ~1,750/sheet | **Messy report-format export** (merged cells, no proper header row) — parse with header offset; use only if time allows |
| 09 | 읍면동별 5세별 주민등록인구 | `데이터` | 418 | 행정구역(동읍면)별, 5세별 age bands, monthly cols `2025.01`–`2026.03`. Region col has **leading full-width spaces (　)** and is forward-fill structured |
| 10 | 건축물대장 총괄표제부 | `Sheet1` | 490 | Building ledger summary — 대지위치, 주용도, 승강기 관련 cols; **no coordinates** (join by address if needed; reference-only) |
| 11 | 건축물대장 표제부 | `Sheet1` | 22,806 | Per-building ledger — 지상층수, **승용승강기수**, 주용도코드명; **no coordinates**; reference-only |

### Data gotchas (learned the hard way — don't rediscover)

- **File 01: 목적지X좌표 is LATITUDE (35.15–35.24), 목적지Y좌표 is LONGITUDE (129.11–129.21)** — naming is swapped vs convention. All coords are WGS84.
- File 01 휠체어여부 values: `수동` 22,243 / `없음` 8,854 / `전동` 6,730 / `기타` 3,443 / `' '` (blank string) 2,620 / `긴스쿠터` 1. Wheelchair trips = 수동+전동 = **66%+ of trips**. Treat `' '` as unknown.
- File 01: cancelled trips have 취소시간 set and NaN 승차/하차 (6,238 cancelled vs 37,687 completed). Decide: analyze demand on ALL requests (demand exists even if cancelled) — cancellations themselves signal unmet demand.
- 18 unique destination 행정동, all within 해운대구, format `부산광역시 해운대구 좌4동` — strip prefix to join.
- Files 03–07 are multi-sheet: metadata/table-definition sheets first; **real data is in the last sheet** (names in table above).
- Facility files 04–07 dong column is `행정동`; store files 02–03 use `행정동명`. A few facility rows use bare 법정동 names (반여동, 우동) — normalize.
- Files 10/11 have some junk/placeholder values from other regions in sample rows (e.g. facility names like 황룡강/장성군 in the *table-definition example column* — ignore definition sheets' example values).

## Key findings already computed (verified from the data — reuse, don't recompute blindly)

**Demand peaks 10:00–11:00 and 14:00–15:00** → hospital/clinic-visit-shaped demand, not commute-shaped.

**Demand vs infra by 행정동** (trips = Duriball destination count; infra = restrooms+parking+charging+elevators; bf% = 무장애가게/음식점):

> Pipeline correction (2026-07-26): 우1동 infra = **132** (not 131) and 반여1동 = **94** (not 93) — the two bare-법정동 facility rows (우동 주차장, 반여동 화장실) are point-in-polygon-assigned to their true 행정동 by `scripts/analysis/build_dashboard_data.py`. `verify_outputs.py` is the canonical number gate.

| Dong | Trips | WC trips | Infra | Trips/Infra | BF coverage |
|---|---|---|---|---|---|
| **좌4동** | **7,358 (#1)** | 5,998 (82%!) | **26** | **283.0 🔴** | 9.4% |
| 중1동 | 5,482 | 3,622 | 166 | 33.0 | 6.6% |
| 우2동 | 5,038 | 3,537 | 193 | 26.1 | 11.6% |
| 우1동 | 4,094 | 2,770 | 131 | 31.3 | 6.1% |
| **반송2동** | 3,103 | 2,237 | 38 | **81.7 🔴** | **3.2%** |
| 재송1동 | 3,086 | 2,022 | 131 | 23.6 | 6.4% |
| 반여1동 | 2,824 | 1,585 | 93 | 30.4 | 5.8% |
| 좌3동 | 1,340 | 381 | 28 | 47.9 | 5.9% |
| 반여4동 | 1,119 | 656 | 27 | 41.4 | 3.4% |
| 반송1동 | 1,368 | 602 | 59 | 23.2 | **1.0%** |
| 반여2동 | 561 | 263 | 16 | 35.1 | **0.6%** |
| 반여3동 | 210 | 195 | 13 | 16.2 | **0.0%** |

**The headline story:**
1. **좌4동 is THE blind spot**: highest demand in the entire gu (7,358 trips, 82% wheelchair users — likely 해운대백병원 area), yet ~10× worse infra-per-trip ratio than tourist areas. Beach/tourist dongs (우2동, 중1동) are well-served; the *residential/hospital* dong where disabled people actually go is not.
2. **반송/반여 belt (반송1·2동, 반여1–4동)** = old hillside residential area: near-zero barrier-free store coverage (0.0–3.4%) despite real demand.
3. **Wheelchair charging stations: only 16 in the whole gu**, 0 in 8 of 18 dongs — an electric wheelchair stranded far from home is a safety issue. Cheap, high-impact fix.
4. Demand timing (10–11h, 14–15h peaks) suggests medical trips → prioritize infra around hospitals/clinics, not just tourist zones.

## Analysis Methodology (the plan)

1. **Demand layer**: aggregate Duriball destinations per 행정동 + per ~300–500m grid (round lat/lon to ~0.003°). Weight wheelchair trips (수동/전동) higher.
2. **Supply layer**: infra counts (4 facility types + 무장애가게) per same units. Optionally distance-based: % of demand points with facility within 300m walking radius.
3. **Gap score** (the differentiator): `AccessGap = normalized_demand − normalized_supply` per unit, or `trips_per_facility`. Rank descending → Q3 answer.
4. **Priority matrix** (Q4): 2×2 of demand (high/low) × supply (high/low). High-demand + low-supply = 1순위. Also rank BY FACILITY TYPE per dong (e.g. 좌4동 needs restrooms + charging; 반송2동 needs BF store surveys).
5. **Creative angles** (pick 1–2, don't gold-plate): cancelled-trip analysis as unmet-demand signal; "外출 완성률" (trip-completion) index per dong; survey-priority list for WillChair (which of the 4,774 unsurveyed restaurants to survey first = high-demand-area restaurants); elderly population (file 09) as latent demand overlay.

## Build Plan (from scratch, fast)

- **Pipeline**: Python (pandas + openpyxl) scripts → clean CSV/GeoJSON aggregates. Keep raw xlsx read-only in `docs/datasets/`; write processed outputs to `data/processed/` (create it).
- **Dashboard**: single-page web app. Map (Leaflet or MapLibre + OpenStreetMap tiles, centered on Haeundae ~35.19, 129.16) with: choropleth of gap score by dong, toggleable facility-type layers, demand heatmap, grid blind-spot overlay. Side panel: rankings table, hourly demand chart, per-dong drill-down.
- Prefer **static precomputed JSON** consumed by the frontend over a live backend — less to break during demo. Add a backend only if a stated requirement needs it.
- Language: UI labels in **Korean** (judges are Korean; dong names must render correctly — always UTF-8).

## Data Usage Rules (from the organizer deck — MUST follow)

- Hackathon use only; **never redistribute raw data** (don't commit raw xlsx to a public repo — they're currently in `docs/datasets/`; keep repo private or gitignore them).
- **No re-identification** of individual Duriball users; no individual movement-path reconstruction (member names/IDs are already anonymized).
- Publish location info only as **행정동/grid aggregates** — never raw individual trip coordinates in public deliverables.
- Frame results as *policy/service reference material*, not administrative decisions.

## Working Style for Claude

- Hackathon mode: ship the smallest thing that answers Q1–Q4 visually, then iterate.
- **When implementing any feature or logic, reference `docs/PRD.md` (requirements, acceptance criteria, metric formulas) and `docs/persona-dashboard-user.md` (user needs) first. All UI follows the `DESIGN-airbnb.md` design system at the repo root.**
- Verify numbers against the "Key findings" table above before presenting; if a recomputation disagrees, say so explicitly.
- All processed data joins happen on the normalized dong name (strip `부산광역시 해운대구 ` prefix, full-width spaces).
- When creating analysis scripts, put them in `scripts/analysis/` (new), temp experiments in the scratchpad, never in `docs/`.
