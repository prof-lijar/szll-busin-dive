#!/usr/bin/env python3
"""Download 행정동 boundaries for 해운대구 → frontend/public/dashboard-v2/data/dong_boundaries.geojson

Source: vuski/admdongkor (행정동 경계 GeoJSON, WGS84).
On any failure this script warns and exits 0 — build_dashboard_data.py detects the
missing file and sets boundary_mode="grid" so the dashboard falls back to a
grid pseudo-choropleth (PRD risk table).

Dong names are normalized to match the dataset convention:
  좌제4동 → 좌4동, 반여제1동 → 반여1동 (strip '제' before a trailing digit+동)
"""
import json
import re
import sys
import urllib.request
from pathlib import Path

OUT = Path(__file__).resolve().parents[2] / "frontend/public/dashboard-v2/data/dong_boundaries.geojson"

# Candidate raw URLs, newest first. vuski/admdongkor versions its files by date.
CANDIDATES = [
    "https://raw.githubusercontent.com/vuski/admdongkor/master/ver20250401/HangJeongDong_ver20250401.geojson",
    "https://raw.githubusercontent.com/vuski/admdongkor/master/ver20241001/HangJeongDong_ver20241001.geojson",
    "https://raw.githubusercontent.com/vuski/admdongkor/master/ver20230701/HangJeongDong_ver20230701.geojson",
]


def github_latest_candidates():
    """Ask the GitHub API for ver* directories in case the hardcoded ones moved."""
    try:
        req = urllib.request.Request(
            "https://api.github.com/repos/vuski/admdongkor/contents/",
            headers={"User-Agent": "dive2026-hackathon"},
        )
        with urllib.request.urlopen(req, timeout=15) as r:
            listing = json.load(r)
        vers = sorted(
            (e["name"] for e in listing if e["type"] == "dir" and e["name"].startswith("ver")),
            reverse=True,
        )
        return [
            f"https://raw.githubusercontent.com/vuski/admdongkor/master/{v}/HangJeongDong_{v}.geojson"
            for v in vers[:3]
        ]
    except Exception:
        return []


def normalize(adm_nm: str) -> str:
    """'부산광역시 해운대구 좌제4동' → '좌4동'"""
    dong = adm_nm.split()[-1]
    return re.sub(r"제(?=\d+동$)", "", dong)


def main():
    urls = github_latest_candidates() + CANDIDATES
    data = None
    for url in urls:
        try:
            print(f"trying {url} ...")
            req = urllib.request.Request(url, headers={"User-Agent": "dive2026-hackathon"})
            with urllib.request.urlopen(req, timeout=120) as r:
                data = json.load(r)
            print("  ok")
            break
        except Exception as e:
            print(f"  failed: {e}")
    if data is None:
        print("WARNING: could not download boundaries — dashboard will use grid fallback.")
        return

    feats = [
        f for f in data["features"]
        if f["properties"].get("adm_nm", "").startswith("부산광역시 해운대구")
    ]
    if len(feats) != 18:
        print(f"WARNING: expected 18 해운대구 dongs, got {len(feats)} — writing anyway.")
    out = {
        "type": "FeatureCollection",
        "features": [
            {
                "type": "Feature",
                "properties": {"name": normalize(f["properties"]["adm_nm"])},
                "geometry": f["geometry"],
            }
            for f in feats
        ],
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(out, ensure_ascii=False), encoding="utf-8")
    names = sorted(f["properties"]["name"] for f in out["features"])
    print(f"wrote {OUT} ({len(feats)} dongs): {', '.join(names)}")


if __name__ == "__main__":
    try:
        main()
    except Exception as e:  # never block the pipeline
        print(f"WARNING: boundary fetch failed ({e}) — grid fallback will be used.")
        sys.exit(0)
