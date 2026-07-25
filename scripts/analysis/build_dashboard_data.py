#!/usr/bin/env python3
"""Build all static JSON consumed by /dashboard-v2 from the raw xlsx datasets.

Inputs : docs/datasets/*.xlsx  (read-only)
Outputs: frontend/public/dashboard-v2/data/
           dong_summary.json     F1 F4 F5 F7 F10 + KPI strip
           grid_demand.json      F3 F9 (GeoJSON polygons, cells >= MIN_CELL_TRIPS trips)
           facilities.json       F2 (GeoJSON points)
           hourly.json           F6
           survey_priority.json  F8

Dataset gotchas encoded here (see CLAUDE.md):
  - file 01: 목적지X좌표 is LATITUDE, 목적지Y좌표 is LONGITUDE (swapped naming)
  - files 03-07: real data lives in the LAST sheet
  - dong col is 행정동 (04-07) vs 행정동명 (02-03); strip '부산광역시 해운대구 ' prefix in 01
  - 휠체어여부: wheelchair = {수동, 전동}; ' ' treated as unknown (still demand)
  - cancelled trips (취소시간 set) COUNT as demand — cancellation is unmet demand
Privacy: outputs are aggregates only. Grid cells with < MIN_CELL_TRIPS trips are
suppressed; no individual trip rows/timestamps ever leave this script.
"""
import json
import math
import re
import unicodedata
import warnings
from datetime import datetime, timezone
from pathlib import Path

import pandas as pd

warnings.filterwarnings("ignore")

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "docs/datasets"
OUT = ROOT / "frontend/public/dashboard-v2/data"

GRID = 0.004          # ~445m lat x ~365m lon at 35.2N
MIN_CELL_TRIPS = 3    # privacy suppression threshold
CHARGER_RADIUS_M = 500

FACILITY_FILES = {
    "toilet":   ("04.해운대구_장애인 화장실 데이터.xlsx",),
    "parking":  ("05.해운대구_장애인 주차장 데이터.xlsx",),
    "charging": ("06.해운대구_휠체어 충전소 데이터.xlsx",),
    "elevator": ("07.해운대구_장애인용 승강기 데이터.xlsx",),
}
FACILITY_KO = {"toilet": "장애인 화장실", "parking": "장애인 주차장",
               "charging": "휠체어 충전소", "elevator": "장애인용 승강기",
               "bf_store": "무장애가게"}


# ---------------------------------------------------------------- helpers
def zscore(s: pd.Series) -> pd.Series:
    return (s - s.mean()) / (s.std(ddof=0) or 1)


def haversine_m(lat1, lon1, lat2, lon2):
    R = 6371000
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp, dl = math.radians(lat2 - lat1), math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * R * math.asin(math.sqrt(a))


def point_in_polygon(lat, lon, ring):
    """Ray-cast; ring = [[lon, lat], ...]."""
    inside = False
    j = len(ring) - 1
    for i in range(len(ring)):
        xi, yi = ring[i][0], ring[i][1]
        xj, yj = ring[j][0], ring[j][1]
        if (yi > lat) != (yj > lat) and lon < (xj - xi) * (lat - yi) / (yj - yi) + xi:
            inside = not inside
        j = i
    return inside


def dong_of_point(lat, lon, boundaries):
    for name, polys in boundaries.items():
        for poly in polys:
            outer = poly[0]
            if point_in_polygon(lat, lon, outer):
                return name
    return None


def load_boundaries():
    p = OUT / "dong_boundaries.geojson"
    if not p.exists():
        return None
    gj = json.loads(p.read_text(encoding="utf-8"))
    out = {}
    for f in gj["features"]:
        g = f["geometry"]
        polys = [g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"]
        out[f["properties"]["name"]] = polys
    return out


def norm_store_name(s):
    if pd.isna(s):
        return ""
    s = unicodedata.normalize("NFKC", str(s))
    return re.sub(r"[\s\(\)\[\]·\-_,.&']", "", s).lower()


# ---------------------------------------------------------------- loaders
def load_trips():
    df = pd.read_excel(DATA / "01.해운대구_두리발 교통약자 이동수요 데이터_20250301_20260331.xlsx",
                       sheet_name="Sheet2")
    df["lat"] = df["목적지X좌표"]   # swapped naming in source
    df["lon"] = df["목적지Y좌표"]
    df["dong"] = df["목적지행정동"].str.replace("부산광역시 해운대구 ", "", regex=False)
    df["wheelchair"] = df["휠체어여부"].isin(["수동", "전동"])
    df["cancelled"] = df["취소시간"].notna()
    df["hour"] = pd.to_datetime(df["접수시간"], errors="coerce").dt.hour
    return df


def load_facilities(boundaries):
    frames = []
    for ftype, (fname,) in FACILITY_FILES.items():
        xl = pd.ExcelFile(DATA / fname)
        d = xl.parse(xl.sheet_names[-1])          # real data = last sheet
        d = d.rename(columns={"시설물명": "name", "행정동": "dong", "위도": "lat", "경도": "lon"})
        d["type"] = ftype
        frames.append(d[["name", "dong", "lat", "lon", "type"]])
    fac = pd.concat(frames, ignore_index=True)
    fac = fac.dropna(subset=["lat", "lon"])
    # fix bare-법정동 rows (반여동, 우동) via point-in-polygon when boundaries exist
    valid = set(boundaries.keys()) if boundaries else set()
    if boundaries is not None:
        bad = ~fac["dong"].isin(valid)
        for i in fac.index[bad]:
            hit = dong_of_point(fac.at[i, "lat"], fac.at[i, "lon"], boundaries)
            if hit:
                fac.at[i, "dong"] = hit
    return fac


def load_bf_stores():
    xl = pd.ExcelFile(DATA / "03.해운대구_무장애가게 데이터.xlsx")
    bf = xl.parse("5.무장애 가게 리스트")
    bf = bf.rename(columns={"행정동명": "dong", "위도": "lat", "경도": "lon", "상호명": "name",
                            "상권업종중분류명": "category"})
    return bf


def load_restaurants():
    st = pd.read_excel(DATA / "02.해운대구_상가(상권)정보_202603.xlsx")
    st = st.rename(columns={"행정동명": "dong", "위도": "lat", "경도": "lon", "상호명": "name",
                            "상권업종소분류명": "category"})
    return st


def load_disabled():
    """File 08, latest sheet (25.12): per-dong registered disabled counts.

    Report-format export: region rows are where col1 is set AND col2 == '합계'
    (columns: 3=합계, 6=심한 장애 소계, 9=심하지 않은 장애 소계); the age rows
    (1..100) that follow each region row allow a 65+ aggregation.
    """
    xl = pd.ExcelFile(DATA / "08.해운대구_장애인 연령 및 장애정도별 등록 현황_202410~202512.xlsx")
    df = xl.parse("25.12", header=None)

    region_idx = df.index[df[1].notna() & (df[2] == "합계")]
    out = {}
    gu_total = None
    for k, i in enumerate(region_idx):
        raw = str(df.at[i, 1]).strip()
        end = region_idx[k + 1] if k + 1 < len(region_idx) else len(df)
        block = df.loc[i + 1 : end - 1]
        ages = pd.to_numeric(block[2], errors="coerce")
        d65p = int(pd.to_numeric(block.loc[ages >= 65, 3], errors="coerce").fillna(0).sum())
        rec = {
            "disabled": int(df.at[i, 3]),
            "disabled_severe": int(df.at[i, 6]),
            "disabled_65p": d65p,
        }
        if raw == "합계":
            gu_total = rec
        else:
            out[raw.replace("부산광역시 해운대구 ", "")] = rec
    return out, gu_total


def load_population():
    """File 09: per-dong total & 65+ population, latest month (2026.03).

    Region col has leading full-width spaces and 제-format names (반송제2동),
    and is forward-fill structured (only set on the '계' row of each block).
    """
    df = pd.read_excel(
        DATA / "09.해운대구_행정구역_읍면동_별_5세별_주민등록인구_20250301_20260331.xlsx",
        sheet_name="데이터",
    )
    df["region"] = (
        df["행정구역(동읍면)별"].ffill().str.replace("　", "", regex=False).str.strip()
    )
    df["region"] = df["region"].str.replace(r"제(?=\d+동$)", "", regex=True)
    month = "2026.03"

    out = {}
    for region, block in df.groupby("region"):
        if region == "해운대구":
            continue
        total = int(block.loc[block["5세별"] == "계", month].iloc[0])
        bands65 = block["5세별"].str.match(r"^(6[5-9]|[7-9]\d|100)")
        pop_65p = int(pd.to_numeric(block.loc[bands65, month], errors="coerce").fillna(0).sum())
        out[region] = {"population": total, "pop_65p": pop_65p}
    return out


BUILDING_USE_GROUPS = {
    "단독주택": "단독주택",
    "공동주택": "공동주택",
    "제1종근린생활시설": "근린생활",
    "제2종근린생활시설": "근린생활",
    "노유자시설": "노유자시설",
}


def load_buildings():
    """File 11 (표제부): per-법정동 multi-floor (3+) buildings without elevators.

    No coordinates in this ledger — aggregate by 법정동 extracted from 대지위치;
    presented as bars/table in the UI, never as a dong choropleth.
    """
    df = pd.read_excel(DATA / "11.해운대구_표제부_2026-02-05.xlsx")
    df = df[df["주부속구분코드명"] == "주건축물"].copy()
    df["bdong"] = df["대지위치"].astype(str).str.extract(r"해운대구\s+(\S+동)")
    df["floors"] = pd.to_numeric(df["지상층수"], errors="coerce").fillna(0)
    df["elevators"] = pd.to_numeric(df["승용승강기수"], errors="coerce").fillna(0)
    multi = df[(df["floors"] >= 3) & df["bdong"].notna()].copy()
    multi["no_elev"] = multi["elevators"] == 0
    multi["use"] = multi["주용도코드명"].map(BUILDING_USE_GROUPS).fillna("기타")

    bdongs = []
    for name, g in multi.groupby("bdong"):
        noelev = g[g["no_elev"]]
        bdongs.append({
            "name": name,
            "total": int(len(g)),
            "no_elev": int(len(noelev)),
            "pct": round(100 * len(noelev) / len(g), 1),
            "uses": {u: int(c) for u, c in noelev["use"].value_counts().items()},
        })
    bdongs.sort(key=lambda b: -b["pct"])
    return {
        "meta": {
            "total_multi": int(len(multi)),
            "total_noelev": int(multi["no_elev"].sum()),
            "pct": round(100 * multi["no_elev"].mean(), 1),
            "noelev_nursing": int(((multi["use"] == "노유자시설") & multi["no_elev"]).sum()),
        },
        "bdongs": bdongs,
        # 법정동 → covered 행정동, for narrative cross-links to the gap map
        "hjd_map": {
            "반송동": ["반송1동", "반송2동"], "반여동": ["반여1동", "반여2동", "반여3동", "반여4동"],
            "우동": ["우1동", "우2동", "우3동"], "중동": ["중1동", "중2동"],
            "좌동": ["좌1동", "좌2동", "좌3동", "좌4동"], "재송동": ["재송1동", "재송2동"],
            "송정동": ["송정동"], "석대동": ["반송1동"],
        },
    }


# ---------------------------------------------------------------- builders
def build(trips, fac, bf, rest, boundaries, disabled, gu_disabled, population):
    dongs = sorted(trips["dong"].dropna().unique())

    # --- per-dong aggregates
    g = trips.groupby("dong")
    t = pd.DataFrame({
        "trips": g.size(),
        "wc_trips": g["wheelchair"].sum(),
        "cancelled": g["cancelled"].sum(),
    }).reindex(dongs).fillna(0).astype(int)

    fac_dong = fac.pivot_table(index="dong", columns="type", aggfunc="size", fill_value=0)
    for c in FACILITY_FILES:
        if c not in fac_dong:
            fac_dong[c] = 0
    t = t.join(fac_dong[list(FACILITY_FILES)], how="left").fillna(0)
    t["bf_store"] = bf.groupby("dong").size().reindex(t.index).fillna(0)
    t["restaurants"] = rest.groupby("dong").size().reindex(t.index).fillna(0)
    for c in ["toilet", "parking", "charging", "elevator", "bf_store", "restaurants"]:
        t[c] = t[c].astype(int)

    t["supply_total"] = t[["toilet", "parking", "charging", "elevator"]].sum(axis=1)
    t["wc_share"] = (t["wc_trips"] / t["trips"].replace(0, 1)).round(3)
    t["cancel_rate"] = (t["cancelled"] / t["trips"].replace(0, 1)).round(3)
    t["bf_coverage"] = (t["bf_store"] / t["restaurants"].replace(0, 1)).round(3)
    t["trips_per_infra"] = (t["trips"] / t["supply_total"].clip(lower=1)).round(1)
    t["gap_z"] = (zscore(t["wc_trips"]) - zscore(t["supply_total"])).round(2)
    t["gap_rank"] = t["gap_z"].rank(ascending=False).astype(int)

    dem_med, sup_med = t["wc_trips"].median(), t["supply_total"].median()
    t["quadrant"] = [
        ("P1" if d > dem_med and s <= sup_med else       # 고수요·저공급 → 1순위
         "P2" if d > dem_med else
         "P3" if s <= sup_med else "P4")
        for d, s in zip(t["wc_trips"], t["supply_total"])
    ]

    # facility-type deficit: z(demand) - z(type count), top-2 per dong
    sub = {c: (zscore(t["wc_trips"]) - zscore(t[c])) for c in
           ["toilet", "parking", "charging", "elevator", "bf_store"]}
    sub = pd.DataFrame(sub)
    t["deficit_types"] = [list(sub.loc[d].sort_values(ascending=False).index[:2]) for d in t.index]

    # --- latent (hidden) demand: files 08+09 vs expressed trip demand
    t["disabled"] = pd.Series({d: disabled.get(d, {}).get("disabled", 0) for d in t.index})
    t["disabled_severe"] = pd.Series({d: disabled.get(d, {}).get("disabled_severe", 0) for d in t.index})
    t["disabled_65p"] = pd.Series({d: disabled.get(d, {}).get("disabled_65p", 0) for d in t.index})
    t["population"] = pd.Series({d: population.get(d, {}).get("population", 0) for d in t.index})
    t["pop_65p"] = pd.Series({d: population.get(d, {}).get("pop_65p", 0) for d in t.index})
    t["elderly_share"] = (t["pop_65p"] / t["population"].replace(0, 1)).round(3)
    t["disabled_per_1k"] = (1000 * t["disabled"] / t["population"].replace(0, 1)).round(1)
    # 수요 발현율: destination-based proxy (trips land where people go, not live)
    t["demand_rate"] = (t["wc_trips"] / t["disabled"].replace(0, 1)).round(2)
    t["latent_z"] = (
        zscore(t["disabled_per_1k"]) + zscore(t["elderly_share"]) - zscore(t["demand_rate"])
    ).round(2)
    t["latent_rank"] = t["latent_z"].rank(ascending=False).astype(int)

    # centers: mean of trip destinations (fallback: facility mean)
    centers = trips.groupby("dong")[["lat", "lon"]].mean().round(5)

    dong_rows = []
    for name, r in t.sort_values("gap_rank").iterrows():
        drank = int(t["trips"].rank(ascending=False)[name])
        deficits_ko = "·".join(FACILITY_KO[x] for x in r["deficit_types"])
        summary = (f"{name}은(는) 수요 {drank}위({r['trips']:,}건, 휠체어 {r['wc_share']*100:.0f}%)"
                   f"이나 편의시설 {r['supply_total']}개 — 시설 1개당 {r['trips_per_infra']}건. "
                   f"우선 부족: {deficits_ko}.")
        lrank = int(r["latent_rank"])
        latent_summary = (
            f"{name}은(는) 등록장애인 {int(r['disabled']):,}명(인구 1천명당 {r['disabled_per_1k']}명), "
            f"65세 이상 {r['elderly_share']*100:.0f}%지만 장애인 1인당 휠체어 이동은 연 {r['demand_rate']}건 — "
            f"숨은수요 {lrank}위. 수요가 낮은 게 아니라 발현되지 못하고 있습니다."
        )
        dong_rows.append({
            "name": name,
            "center": [float(centers.loc[name, "lat"]), float(centers.loc[name, "lon"])],
            "trips": int(r["trips"]), "wc_trips": int(r["wc_trips"]),
            "wc_share": float(r["wc_share"]),
            "cancelled": int(r["cancelled"]), "cancel_rate": float(r["cancel_rate"]),
            "facilities": {c: int(r[c]) for c in ["toilet", "parking", "charging", "elevator", "bf_store"]},
            "supply_total": int(r["supply_total"]),
            "restaurants": int(r["restaurants"]), "bf_coverage": float(r["bf_coverage"]),
            "trips_per_infra": float(r["trips_per_infra"]),
            "gap_z": float(r["gap_z"]), "gap_rank": int(r["gap_rank"]),
            "demand_rank": drank,
            "quadrant": r["quadrant"], "deficit_types": r["deficit_types"],
            "summary_ko": summary,
            # hidden-demand block (files 08+09)
            "disabled": int(r["disabled"]), "disabled_severe": int(r["disabled_severe"]),
            "disabled_65p": int(r["disabled_65p"]),
            "population": int(r["population"]), "pop_65p": int(r["pop_65p"]),
            "elderly_share": float(r["elderly_share"]),
            "disabled_per_1k": float(r["disabled_per_1k"]),
            "demand_rate": float(r["demand_rate"]),
            "latent_z": float(r["latent_z"]), "latent_rank": lrank,
            "latent_summary_ko": latent_summary,
        })

    kpi = {
        "total_trips": int(len(trips)),
        "wc_trip_share": round(float(trips["wheelchair"].mean()), 3),
        "cancelled": int(trips["cancelled"].sum()),
        "bf_coverage_pct": round(100 * len(bf) / len(rest), 1),
        "charging_stations": int((fac["type"] == "charging").sum()),
        "total_disabled": int(gu_disabled["disabled"]) if gu_disabled else 0,
        "total_disabled_severe": int(gu_disabled["disabled_severe"]) if gu_disabled else 0,
        "disabled_65p_share": round(gu_disabled["disabled_65p"] / gu_disabled["disabled"], 3)
        if gu_disabled and gu_disabled["disabled"] else 0,
        "total_population": int(t["population"].sum()),
        "elderly_share": round(float(t["pop_65p"].sum() / max(t["population"].sum(), 1)), 3),
    }
    dong_summary = {
        "meta": {
            "generated_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
            "boundary_mode": "geojson" if boundaries else "grid",
            "grid_deg": GRID, "min_cell_trips": MIN_CELL_TRIPS,
            "charger_radius_m": CHARGER_RADIUS_M,
            "kpi": kpi,
        },
        "dongs": dong_rows,
    }

    # --- grid demand (privacy: suppress < MIN_CELL_TRIPS)
    trips["glat"] = (trips["lat"] / GRID).round() * GRID
    trips["glon"] = (trips["lon"] / GRID).round() * GRID
    gg = trips.groupby(["glat", "glon"]).agg(
        trips=("dong", "size"), wc_trips=("wheelchair", "sum"),
        cancelled=("cancelled", "sum"),
        dong=("dong", lambda s: s.mode().iat[0] if len(s.mode()) else None),
    ).reset_index()
    gg = gg[gg["trips"] >= MIN_CELL_TRIPS]

    chargers = fac[fac["type"] == "charging"][["lat", "lon"]].values.tolist()
    feats = []
    h = GRID / 2
    for _, r in gg.iterrows():
        la, lo = float(r["glat"]), float(r["glon"])
        nearest = min(haversine_m(la, lo, c[0], c[1]) for c in chargers) if chargers else None
        feats.append({
            "type": "Feature",
            "geometry": {"type": "Polygon", "coordinates": [[
                [lo - h, la - h], [lo + h, la - h], [lo + h, la + h], [lo - h, la + h], [lo - h, la - h],
            ]]},
            "properties": {
                "id": f"{la:.3f}_{lo:.3f}",
                "trips": int(r["trips"]), "wc_trips": int(r["wc_trips"]),
                "cancelled": int(r["cancelled"]), "dong": r["dong"],
                "nearest_charger_m": int(round(nearest)) if nearest is not None else None,
            },
        })
    grid_demand = {"type": "FeatureCollection", "features": feats}

    # --- facilities points (incl. bf stores)
    fac_feats = [
        {"type": "Feature",
         "geometry": {"type": "Point", "coordinates": [float(r["lon"]), float(r["lat"])]},
         "properties": {"type": r["type"], "name": str(r["name"]), "dong": r["dong"]}}
        for _, r in fac.iterrows()
    ] + [
        {"type": "Feature",
         "geometry": {"type": "Point", "coordinates": [float(r["lon"]), float(r["lat"])]},
         "properties": {"type": "bf_store", "name": str(r["name"]), "dong": r["dong"]}}
        for _, r in bf.dropna(subset=["lat", "lon"]).iterrows()
    ]
    facilities = {"type": "FeatureCollection", "features": fac_feats}

    # --- hourly
    def hourly_of(sub):
        vc = sub["hour"].value_counts()
        return [int(vc.get(hh, 0)) for hh in range(24)]
    hourly = {
        "all": hourly_of(trips),
        "wc": hourly_of(trips[trips["wheelchair"]]),
        "dongs": {d: hourly_of(trips[trips["dong"] == d]) for d in dongs},
    }

    # --- survey priority (F8): restaurants not yet surveyed as bf stores
    bf_keys = set(zip(bf["dong"], bf["name"].map(norm_store_name)))
    rest = rest.copy()
    rest["surveyed"] = [
        (d, n) in bf_keys for d, n in zip(rest["dong"], rest["name"].map(norm_store_name))
    ]
    grid_trip_lookup = {(f"{la:.3f}", f"{lo:.3f}"): int(n) for la, lo, n
                        in zip(gg["glat"], gg["glon"], gg["trips"])}

    def grid_trips_at(lat, lon):
        la = round(lat / GRID) * GRID
        lo = round(lon / GRID) * GRID
        return grid_trip_lookup.get((f"{la:.3f}", f"{lo:.3f}"), 0)

    surv_rows = []
    wc_z = zscore(t["wc_trips"])
    prio_raw = wc_z * (1 - t["bf_coverage"])
    prio = ((prio_raw - prio_raw.min()) / (prio_raw.max() - prio_raw.min())).round(2)
    for d in t.sort_values("wc_trips", ascending=False).index:
        sub_r = rest[(rest["dong"] == d) & (~rest["surveyed"]) & rest["lat"].notna()]
        sub_r = sub_r.assign(grid_trips=[grid_trips_at(a, b) for a, b in zip(sub_r["lat"], sub_r["lon"])])
        top = sub_r.sort_values("grid_trips", ascending=False).head(20)
        surv_rows.append({
            "dong": d,
            "trips": int(t.loc[d, "trips"]), "wc_trips": int(t.loc[d, "wc_trips"]),
            "restaurants": int(t.loc[d, "restaurants"]),
            "surveyed": int(rest[(rest["dong"] == d) & rest["surveyed"]].shape[0]),
            "unsurveyed": int(sub_r.shape[0]),
            "bf_coverage": float(t.loc[d, "bf_coverage"]),
            "priority_score": float(prio[d]),
            "top_unsurveyed": [
                {"name": str(r["name"]), "category": str(r["category"]),
                 "lat": round(float(r["lat"]), 5), "lon": round(float(r["lon"]), 5),
                 "grid_trips": int(r["grid_trips"])}
                for _, r in top.iterrows()
            ],
        })
    survey_priority = {"dongs": surv_rows}

    return dong_summary, grid_demand, facilities, hourly, survey_priority


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    boundaries = load_boundaries()
    print(f"boundaries: {'geojson (' + str(len(boundaries)) + ' dongs)' if boundaries else 'MISSING — grid fallback'}")
    trips = load_trips()
    fac = load_facilities(boundaries)
    bf = load_bf_stores()
    rest = load_restaurants()

    disabled, gu_disabled = load_disabled()
    population = load_population()
    building_access = load_buildings()

    outputs = build(trips, fac, bf, rest, boundaries, disabled, gu_disabled, population)
    names = ["dong_summary.json", "grid_demand.json", "facilities.json", "hourly.json",
             "survey_priority.json", "building_access.json"]
    for name, obj in zip(names, list(outputs) + [building_access]):
        p = OUT / name
        p.write_text(json.dumps(obj, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        print(f"wrote {p} ({p.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
