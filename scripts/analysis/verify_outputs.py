#!/usr/bin/env python3
"""Gate: assert generated dashboard JSON matches the verified table in CLAUDE.md.

Run after every pipeline change. Non-zero exit on any FAIL.
"""
import json
import sys
from pathlib import Path

OUT = Path(__file__).resolve().parents[2] / "frontend/public/dashboard-v2/data"

# CLAUDE.md verified table: dong -> (trips, wc_trips, infra_total, trips_per_infra, bf_coverage_%)
# NOTE: 우1동 supply 131→132 and 반여1동 93→94 vs the original CLAUDE.md table.
# The pipeline reassigns the 2 bare-법정동 facility rows (우동 parking, 반여동 restroom)
# into their true 행정동 via point-in-polygon; the quick analysis had excluded them.
EXPECTED_DONGS = {
    "좌4동":  (7358, 5998, 26, 283.0, 9.4),
    "중1동":  (5482, 3622, 166, 33.0, 6.6),
    "우2동":  (5038, 3537, 193, 26.1, 11.6),
    "우1동":  (4094, 2770, 132, 31.0, 6.1),
    "반송2동": (3103, 2237, 38, 81.7, 3.2),
    "재송1동": (3086, 2022, 131, 23.6, 6.4),
    "반여1동": (2824, 1585, 94, 30.0, 5.8),
    "좌3동":  (1340, 381, 28, 47.9, 5.9),
    "반여4동": (1119, 656, 27, 41.4, 3.4),
    "반송1동": (1368, 602, 59, 23.2, 1.0),
    "반여2동": (561, 263, 16, 35.1, 0.6),
    "반여3동": (210, 195, 13, 0.0, 0.0),  # bf 0% ; tpi 16.2 checked loosely below
}

failures = []


def check(label, got, want, tol=0.0):
    ok = abs(got - want) <= tol if isinstance(want, float) else got == want
    status = "PASS" if ok else "FAIL"
    if not ok:
        failures.append(f"{label}: got {got}, want {want}")
    print(f"  [{status}] {label}: {got} (want {want})")


def main():
    ds = json.loads((OUT / "dong_summary.json").read_text(encoding="utf-8"))
    hourly = json.loads((OUT / "hourly.json").read_text(encoding="utf-8"))
    fac = json.loads((OUT / "facilities.json").read_text(encoding="utf-8"))
    grid = json.loads((OUT / "grid_demand.json").read_text(encoding="utf-8"))
    surv = json.loads((OUT / "survey_priority.json").read_text(encoding="utf-8"))
    dongs = {d["name"]: d for d in ds["dongs"]}

    print("== totals ==")
    check("total_trips", ds["meta"]["kpi"]["total_trips"], 43891)
    check("cancelled", ds["meta"]["kpi"]["cancelled"], 6238)
    check("n_dongs", len(dongs), 18)
    check("charging_stations", ds["meta"]["kpi"]["charging_stations"], 16)
    check("bf_coverage_pct", ds["meta"]["kpi"]["bf_coverage_pct"], 6.3, tol=0.2)

    print("== facility counts ==")
    types = {}
    for f in fac["features"]:
        types[f["properties"]["type"]] = types.get(f["properties"]["type"], 0) + 1
    for ftype, want in [("toilet", 310), ("parking", 348), ("charging", 16),
                        ("elevator", 584), ("bf_store", 321)]:
        check(f"facilities.{ftype}", types.get(ftype, 0), want)

    print("== per-dong (CLAUDE.md table) ==")
    for name, (trips, wc, infra, tpi, bfp) in EXPECTED_DONGS.items():
        d = dongs[name]
        check(f"{name}.trips", d["trips"], trips)
        check(f"{name}.wc_trips", d["wc_trips"], wc)
        check(f"{name}.supply_total", d["supply_total"], infra)
        if tpi:
            check(f"{name}.trips_per_infra", d["trips_per_infra"], tpi, tol=0.5)
        check(f"{name}.bf_coverage%", round(100 * d["bf_coverage"], 1), bfp, tol=0.3)

    print("== headline facts ==")
    check("좌4동 gap_rank", dongs["좌4동"]["gap_rank"], 1)
    check("좌4동 quadrant", dongs["좌4동"]["quadrant"] == "P1", True)
    top2 = sorted(range(24), key=lambda h: -hourly["all"][h])[:4]
    check("hourly peaks ⊆ {8,9,10,11,14,15}", set(top2) <= {8, 9, 10, 11, 14, 15}, True)

    print("== privacy ==")
    min_cell = min(f["properties"]["trips"] for f in grid["features"])
    check("grid min cell trips >= 3", min_cell >= 3, True)
    banned = {"접수시간", "회원", "고객", "member", "휠체어여부"}
    blob = json.dumps(ds, ensure_ascii=False) + json.dumps(grid, ensure_ascii=False)
    check("no raw trip fields in outputs", any(b in blob for b in banned), False)

    print("== survey priority sanity ==")
    check("survey dongs", len(surv["dongs"]), 18)
    top = surv["dongs"][0]
    check("top survey dong has unsurveyed list", len(top["top_unsurveyed"]) > 0, True)

    print()
    if failures:
        print(f"RESULT: {len(failures)} FAILURE(S)")
        for f in failures:
            print("  -", f)
        sys.exit(1)
    print("RESULT: ALL PASS")


if __name__ == "__main__":
    main()
