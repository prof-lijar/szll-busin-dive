# Report v1 — 외출완성지수 Dashboard: Features, Problems & Value

> DIVE 2026 · 부산시설공단 × 윌체어(WillChair) 발제 대응 산출물
> Live at `/dashboard-v2` · Data pipeline: `scripts/analysis/` · Requirements: `docs/PRD.md` · Users: `docs/persona-dashboard-user.md`

---

## 0. The One-Line Thesis

**"두리발은 데려다줍니다. 그런데 내릴 수 있습니까?"**
Transport is only half of an outing. This dashboard fuses 43,891 Duriball trip records with 1,579 barrier-free facilities + 321 surveyed stores to show — for the first time on one screen — where the mobility-impaired actually *go*, and whether the city is *ready for them when they arrive*.

Every feature below exists to answer one of the four challenge questions (Q1 demand → Q2 supply → Q3 blind spots → Q4 priority) for a specific real user.

---

## 1. Data Pipeline (invisible, but the foundation)

**What it does** — Three Python scripts convert 11 raw xlsx files into 6 static JSON aggregates. `verify_outputs.py` hard-asserts every published number against an independently verified table (ALL PASS). Privacy is enforced structurally: grid cells under 3 trips are suppressed, and no individual trip record, timestamp, or ID ever reaches the browser.

**Problem it solves** — The organizers' core diagnosis: *"데이터 파편화 — 기관별로 데이터가 분산, 통합 파악이 불가능"* (Ministry of Health data ≠ 국토부 data ≠ 공단 data ≠ 민간 data). Five sources with three different dong-name conventions, swapped coordinate columns, and report-format Excel exports are unified into one clean, joinable model keyed on 행정동 + 400m grid.

**Value delivered**
- *Trust*: every number a judge sees can be traced to a passing assertion. No "약 ~" hand-waving.
- *Compliance*: the aggregate-only design means data usage rules (no re-identification, no raw redistribution) are guaranteed by architecture, not by promise.
- *Repeatability*: rerun 3 scripts → new quarter's data goes live. This is what makes the tool adoptable after the hackathon, not just demoable.

---

## 2. F1 — 외출완성지수 Choropleth (갭 스코어 지도)

**What it does** — Colors all 18 행정동 by `gap_z = z(휠체어 수요) − z(편의시설 공급)`. Red = high demand meeting scarce infrastructure. Tooltip shows demand, supply, and trips-per-facility; click selects the dong everywhere in the app.

**Problem it solves** — Demand maps existed (공단 내부). Facility lists existed (윌체어, 구청). **Nobody had ever divided one by the other.** A demand-only map would tell you to invest in 중1동 (tourist center); a supply-only map shows 우2동 is "well equipped." Both miss the point.

**Value delivered** — The headline discovery: **좌4동 is the single darkest polygon** — #1 demand in the entire gu (7,358 trips, 82% wheelchair users — the 해운대백병원 area) served by just 26 facilities: **283 trips per facility, ~10× worse than the tourist coast**. The city's accessibility investment is where tourists are, not where disabled residents actually go. This single map answers Q3 in five seconds and is the screenshot 김정훈 (공단 팀장) pastes into his council briefing.

## 3. F2 — Facility Layers (편의시설 5종 토글)

**What it does** — Toggleable point layers for 화장실(310) · 주차장(348) · 충전소(16) · 승강기(584) · 무장애가게(321), each chip showing its live count.

**Problem it solves** — Persona 정미경's reality: *"화장실 지도가 없다. 외출 전 물을 안 마신다."* Facility data was scattered across agencies; even the count per type per neighborhood was unknown.

**Value delivered** — Q2 answered visually: toggle 충전소 and the map shows **16 dots for an entire district of 372,000 people** — the scarcity IS the finding. Overlay facilities on the red choropleth and the mismatch between where dots cluster (coast) and where red is deepest (좌4동, 반송 belt) needs no explanation.

## 4. F3 — Demand Grid (격자 수요 밀도)

**What it does** — ~400m grid cells shaded by trip density; switchable with the 행정동/격자 pill. Cells under 3 trips are suppressed (privacy).

**Problem it solves** — Dong-level averages hide street-level truth: a dong can look "supplied" while all its demand concentrates in one hospital block 800m from every facility. Also serves as the fallback choropleth if boundary data is unavailable (risk mitigation).

**Value delivered** — Turns "improve 좌4동" (too vague to fund) into "improve *these four cells* around the hospital" (a budget line 박소연 can write). Grid granularity is also what makes F8 and F9 possible.

## 5. F4 — Dong Detail Panel (동 상세 + 자동 요약)

**What it does** — Click any dong → its full profile: an auto-generated one-sentence Korean summary, the one loud number (trips-per-facility, 52px red), six stat cards, per-facility-type deficit bars with 부족 badges, and the dong's own hourly demand curve.

**Problem it solves** — 김정훈's pain: *"데이터는 있는데 이야기가 없다. 보고서 한 장 만드는 데 3일."* Raw numbers don't survive a council Q&A; sentences do.

**Value delivered** — The report-ready sentence, machine-written from live data: *"좌4동은 수요 1위(7,358건, 휠체어 82%)이나 편의시설 26개 — 시설 1개당 283건. 우선 부족: 휠체어 충전소·장애인 화장실."* Three clicks from page load to a paste-able fact — the persona's exact success criterion. The deficit bars also answer *"그래서 뭘 지어야 하는데?"* per dong, not just "something."

## 6. F5 — Priority Ranking Table (우선순위 랭킹)

**What it does** — All 18 dongs ranked by gap score, showing demand, supply, trips-per-facility, and the top-2 deficient facility types per dong. Rows sync with map selection.

**Problem it solves** — 박소연's audit fear: facility sites are currently chosen by complaint volume — *"나중에 감사 지적을 받을까 두렵다."* And the organizers' explicit evaluation weight: *"단순 아이디어보다 데이터 기반 우선순위 도출을 중시할 것."*

**Value delivered** — Q4's literal answer, sortable and defensible: 1위 좌4동(주차장·승강기), 2위 반송2동(무장애가게·주차장), 3위 반여4동. This is the evidence page for a 국비 공모 application — priority + facility type + magnitude in one table.

## 7. F6 — Hourly Demand Chart (시간대별 수요)

**What it does** — 24-hour demand bars, with the 10–11h and 14–15h peaks highlighted in brand red; per-dong version inside the detail panel.

**Problem it solves** — Policy assumed commute-shaped or leisure-shaped demand. The data says otherwise.

**Value delivered** — The double peak is **outpatient-clinic-shaped**: these are medical trips. This reframes the whole investment logic — accessibility infrastructure belongs around hospitals and clinics first, not beaches — and explains *why* 좌4동 (백병원) leads every chart. It's the analytical "aha" that elevates the deck from map-drawing to insight (창의성 20점 criterion).

## 8. F7 — Cancellation Overlay (취소율 = 미충족 수요)

**What it does** — One pill-switch recolors the choropleth by cancellation rate: 6,238 cancelled bookings (14.2% of all requests) mapped by destination.

**Problem it solves** — Cancellations were operational noise nobody analyzed. But a cancelled trip to a specific destination is a person who *tried* to go somewhere and gave up — the closest thing in any dataset to measuring the 66.8% who report not going out at all.

**Value delivered** — A genuinely novel metric (differentiation criterion): **latent, unmet demand** — invisible in completed-trip analytics. High-cancellation dongs are where improving destination infrastructure converts "gave up" into "went." For 정미경, this is her cancelled bookings finally *counting for something*: each one now pushes her neighborhood up the priority list.

## 9. F8 — Survey Priority List (조사 우선순위)

**What it does** — Cross-references the 5,147 registered restaurants against the 321 surveyed ones, ranks the ~4,800 unsurveyed by `휠체어 수요 z-score × 정보 공백`, and lists the top-20 per dong with the trip volume of their exact grid cell.

**Problem it solves** — The 93.7% information vacuum can't be closed by brute force: 이수민's surveyors do ~10 stores/day — random order means 2 years. Nationwide, 지자체 field surveys take 5–8 months and are stale on arrival.

**Value delivered** — **Survey ROI**: the demand data now routes the surveyors. Proof it works: the #1 target is *나베야돈까스 백병원점* — an unsurveyed restaurant sitting in a grid cell with **5,407 trips**, right at the hospital where wheelchair users already are. Every store surveyed there helps orders of magnitude more people than a random pick. This is also the feature that turns the dashboard into WillChair's SaaS roadmap — the business-model slide writes itself.

## 10. F9 — Charger Dead Zones (충전 사각지대)

**What it does** — Draws 500m coverage radii around all 16 wheelchair charging stations and outlines every high-demand grid cell (≥20 wheelchair trips) beyond all of them, with distance-to-nearest precomputed.

**Problem it solves** — 정미경: *"외출 반경이 배터리 잔량으로 결정된다."* A stranded electric wheelchair is a safety incident, not an inconvenience. 8 of 18 dongs have zero chargers, and no one had mapped where demand and coverage diverge.

**Value delivered** — The cheapest, fastest policy win in the entire analysis: a charger is a power outlet and a sign, not a construction project. The map hands 부산시설공단 a literal installation list — red dashed cells in the 반송·반여 belt and around 좌4동 — with expected beneficiaries quantified per location. Ideal "we can act Monday" closer for the demo.

## 11. F10 — Priority Matrix (수요×공급 매트릭스)

**What it does** — 2×2 scatter of all 18 dongs: wheelchair demand (y) vs facility supply (x), median reference lines, quadrant-colored dots; click any dot to jump to its detail.

**Problem it solves** — A ranking says who's first; it doesn't say *why* or expose the strategic structure. Budget committees think in portfolios, not lists.

**Value delivered** — One glance shows the whole strategy: **P1 (고수요·저공급)** = 좌4동·반송2동 → build now; **P2** = 중1동·우2동 → maintain; **P3** = 반여3동 → monitor (small but 93% wheelchair share — watch it). It also *defends* the plan: when someone asks "why not my dong?", the dot's position is the answer. Classic McKinsey-style prioritization, but computed from real trips instead of workshops.

---

## 11-A. N1 — 숨은 수요 (Hidden Demand View) · 좌측 내비 2번

**What it does** — Fuses registered-disabled statistics (file 08, 17,293명) and resident population (file 09, 371,470명) with trip data: choropleth of the **숨은수요지수** `z(장애인/1천명) + z(65+ 비율) − z(1인당 이동 발현율)`, a density-vs-expression scatter, and a per-dong latent ranking with auto-written summary.

**Problem it solves** — The structural blind spot of every trip-based analysis: **Duriball data only counts people who already travel.** The 66.8% who stopped going out generate zero rows. A dong can look "low demand" precisely because it is the most inaccessible.

**Value delivered** — The finding that reframes the whole deck: **반송2동 has the most registered disabled residents in the gu (2,591, including 1,132 severe — 2.3× the runner-up) but near the lowest per-person trip rate (0.86/year vs 좌4동's ~9)**. The entire 반송·반여 belt occupies latent ranks 1–4. It's not low demand — it's suppressed demand. For 김정훈 this pre-answers the council question "per-capita로 봐도 그런가?"; for 박소연 it's severity-weighted welfare-budget evidence; for 정미경 it means the neighbors who quit booking finally count.

## 11-B. N2 — 건물 접근성 (Vertical Access View) · 좌측 내비 3번

**What it does** — Parses the building ledger (file 11, 22,806 buildings) into the vertical dimension: of **11,020 buildings with 3+ floors, 9,206 (83.5%) have no elevator**, broken down per 법정동 (bars) and by use type, with an explicit "no coordinates in the ledger" caveat instead of a fake map.

**Problem it solves** — Facility counts measure public infrastructure; the building stock itself is the barrier nobody quantified. 반송동 97.7% / 반여동 94.7% elevator-less — the same belt again, by a third independent method.

**Value delivered** — Triangulation (gap map × hidden demand × building stock all point at one belt) and the sharpest single fact for policy: **64 노유자시설 — facilities *for* the elderly and children — have 3+ floors and no elevator.** That's 박소연's audit-proof 승강기 지원사업 target list, and for 이수민 it identifies where ground-floor store surveys are the only viable accessibility path.

## 12. How the Features Answer the Four Questions

| Challenge question | Answered by | The answer |
|---|---|---|
| Q1 수요가 높은 지역은? | F3 grid, F6 hourly, F5 table | 좌4동(7,358) > 중1동 > 우2동; medical-trip shaped, 10–11h/14–15h |
| Q2 인프라는 충분한가? | F2 layers, F4 deficit bars | Coast: yes. 좌4동·반송벨트: no. 충전소는 전 지역 16곳뿐 |
| Q3 사각지대는 어디인가? | **F1 갭 지도**, F7 취소율, F9 충전 | 좌4동 (283건/시설, 평균의 10배), 반송2동, 반여4동 |
| Q4 무엇을 먼저 개선하나? | **F5 랭킹, F10 매트릭스**, F8 조사 | 1순위 좌4동: 충전소+화장실 / 반송벨트: 무장애가게 조사 (F8 리스트로 실행) |

## 13. Value by Stakeholder (persona check)

- **부산시설공단 (김정훈)** — council-ready map + auto-written sentences; cancellation analysis turns his own operational data into budget-defense evidence. 3 clicks, no training, no login.
- **해운대구청 (박소연)** — audit-proof site-selection: ranking + matrix + per-dong deficit types = the evidence section of a funding application. F9 gives her a quick, cheap first win.
- **윌체어 (이수민)** — F8 converts a 2-year random survey into a demand-ordered route; the dashboard itself is the pilot of a per-district SaaS report product.
- **휠체어 이용자 (정미경)** — indirect but real: her cancelled trips now move policy; chargers and surveyed restaurants arrive where she actually goes. The end state is the product's name — 외출이 '완성'되는 도시.

## 14. Honest Limitations (v1)

1. **13 months of data, one district** — seasonality is partially covered, but Haeundae-gu patterns may not generalize; the pipeline does, which is the point.
2. **Duriball trips ≠ all mobility demand** — bus/taxi/walking trips by the mobility-impaired are invisible here; Duriball is a lower bound skewed to registered users.
3. **Facility counts ≠ facility quality** — a broken ramp counts as 1. WillChair's 12-item survey (F8) is the path to quality-weighted supply.
4. **Cancellation ≠ always "gave up"** — some cancellations are duplicates or schedule changes; the rate is a proxy, presented as such.
5. **Gap z-score is scale-sensitive** — with n=18 dongs, one outlier (좌4동) stretches the scale; grid view (F3) is the robustness check.

## 15. What v2 Would Add

- Quality-weighted supply index from WillChair's 12 accessibility attributes
- 고령인구(File 09) as latent-demand layer; registered-disabled (File 08) normalization per capita
- "여기 지으면 갭 −12%" siting simulation (greedy coverage optimization on the grid)
- Expansion to Busan's 16 구·군 as Duriball data opens on 공공데이터포털 — then the 226 지자체 whose 5–8 month field surveys this replaces
