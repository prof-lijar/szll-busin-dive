#!/usr/bin/env python3
"""
Busan Open Data Fetcher — data.go.kr
=====================================
Pulls attraction, facility, and accessibility data for Busan destinations
from the Korean Public Data Portal (data.go.kr).

API: 부산광역시_부산명소정보 서비스 (Busan Attraction Information Service)
Org Code: 6260000 (Busan Metropolitan City)

Usage:
    export DATA_GO_KR_KEY="your_service_key_here"
    python3 scripts/fetch_busan_data.py

Output:
    data/busan_attractions.json        — Full raw API response (all pages)
    data/busan_attractions_clean.json  — Cleaned & structured data
    data/busan_accessibility.json      — Accessibility-only extract
"""

import os
import sys
import json
import time
import math
import urllib.request
import urllib.parse
import urllib.error
from datetime import datetime, timezone


# ─── CONFIGURATION ───────────────────────────────────────────────────────────

SERVICE_KEY = os.environ.get("DATA_GO_KR_KEY", "cd11b787222db4a21d45f2c28c2183aa8ac9d403a184be554eefdb9370b66138")

BASE_URL = "https://apis.data.go.kr/6260000/AttractionService/getAttractionKr"

ROWS_PER_PAGE = 50   # Max rows per request
REQUEST_DELAY = 0.3  # Seconds between API calls (be polite)

# Output directory
OUTPUT_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data")


# ─── ACCESSIBILITY KEYWORD MAPPINGS ──────────────────────────────────────────

ACCESSIBILITY_KEYWORDS = {
    "wheelchair": ["휠체어", "wheelchair"],
    "elevator": ["엘리베이터", "승강기", "elevator", "리프트", "lift"],
    "ramp": ["경사로", "ramp", "슬로프"],
    "braille": ["점자", "braille"],
    "tactile_blocks": ["점자 블록", "유도 블록", "유도로", "tactile"],
    "accessible_restroom": ["장애인 화장실", "장애인화장실", "accessible restroom", "accessible toilet"],
    "accessible_parking": ["장애인 주차", "장애인주차", "accessible parking"],
    "guide_dog": ["안내견", "guide dog"],
    "audio_guide": ["음성 안내", "오디오 가이드", "audio guide"],
    "sign_language": ["수어", "수화", "sign language"],
    "wheelchair_seat": ["휠체어석", "wheelchair seat"],
    "wheelchair_rental": ["휠체어 대여", "휠체어대여", "무료대여", "wheelchair rental"],
    "low_floor": ["저상", "low floor", "저상버스"],
}


# ─── API FETCHING ────────────────────────────────────────────────────────────

def fetch_page(page_no: int, num_of_rows: int = ROWS_PER_PAGE) -> dict:
    """Fetch a single page from the Busan Attraction API."""
    params = urllib.parse.urlencode({
        "serviceKey": SERVICE_KEY,
        "numOfRows": num_of_rows,
        "pageNo": page_no,
        "resultType": "json",
    })
    url = f"{BASE_URL}?{params}"

    try:
        # Korean government APIs often use self-signed certificate chains
        import ssl
        ctx = ssl.create_default_context()
        ctx.check_hostname = False
        ctx.verify_mode = ssl.CERT_NONE

        req = urllib.request.Request(url, headers={"Accept": "application/json"})
        with urllib.request.urlopen(req, timeout=30, context=ctx) as resp:
            raw = resp.read().decode("utf-8")
            return json.loads(raw)
    except urllib.error.HTTPError as e:
        print(f"  ✗ HTTP Error {e.code} on page {page_no}: {e.reason}")
        return None
    except urllib.error.URLError as e:
        print(f"  ✗ URL Error on page {page_no}: {e.reason}")
        return None
    except json.JSONDecodeError:
        print(f"  ✗ Invalid JSON response on page {page_no}")
        return None


def fetch_all_attractions() -> list[dict]:
    """Fetch ALL attractions across all pages."""
    print("━" * 60)
    print("  Busan Open Data Fetcher — data.go.kr")
    print("  API: AttractionService/getAttractionKr")
    print("━" * 60)

    # First request to get total count
    print("\n⏳ Fetching page 1 to determine total count...")
    first_page = fetch_page(1)
    if not first_page:
        print("✗ Failed to fetch first page. Check your API key.")
        sys.exit(1)

    # Parse response structure
    body = first_page.get("getAttractionKr", {})
    total_count = body.get("totalCount", 0)
    items = body.get("item", [])

    total_pages = math.ceil(total_count / ROWS_PER_PAGE)
    print(f"  ✓ Total attractions: {total_count}")
    print(f"  ✓ Total pages: {total_pages} ({ROWS_PER_PAGE}/page)")

    all_items = list(items)

    # Fetch remaining pages
    for page in range(2, total_pages + 1):
        print(f"  ⏳ Fetching page {page}/{total_pages}...")
        time.sleep(REQUEST_DELAY)
        data = fetch_page(page)
        if data:
            page_items = data.get("getAttractionKr", {}).get("item", [])
            all_items.extend(page_items)
            print(f"    ✓ Got {len(page_items)} items (total: {len(all_items)})")
        else:
            print(f"    ✗ Failed to fetch page {page}, skipping.")

    print(f"\n✅ Fetched {len(all_items)} total attractions")
    return all_items


# ─── DATA CLEANING & STRUCTURING ────────────────────────────────────────────

def parse_accessibility(raw_text: str) -> dict:
    """
    Parse the MIDDLE_SIZE_RM1 field into structured accessibility features.
    Example input: "물품보관소(1, 2층), 휠체어 무료대여, 점자 블록, 안내견 동반출입, 엘리베이터"
    """
    if not raw_text or not raw_text.strip():
        return {"raw": "", "features": [], "score": 0, "has_data": False}

    features_found = []
    for feature_key, keywords in ACCESSIBILITY_KEYWORDS.items():
        for keyword in keywords:
            if keyword.lower() in raw_text.lower():
                features_found.append(feature_key)
                break

    # Simple accessibility score: ratio of features found
    max_features = len(ACCESSIBILITY_KEYWORDS)
    score = round((len(features_found) / max_features) * 100) if features_found else 0

    return {
        "raw": raw_text.strip(),
        "features": list(set(features_found)),
        "feature_count": len(set(features_found)),
        "score": score,
        "has_data": True,
    }


def clean_attraction(item: dict) -> dict:
    """Transform a raw API item into a clean, structured record."""
    accessibility = parse_accessibility(item.get("MIDDLE_SIZE_RM1", ""))

    return {
        # Identity
        "id": item.get("UC_SEQ"),
        "title": item.get("MAIN_TITLE", "").strip(),
        "place": item.get("PLACE", "").strip(),
        "subtitle": item.get("SUBTITLE", "").strip(),
        "description_title": item.get("TITLE", "").strip(),

        # Location
        "district": item.get("GUGUN_NM", "").strip(),
        "address": item.get("ADDR1", "").strip(),
        "lat": item.get("LAT"),
        "lng": item.get("LNG"),

        # Contact & Info
        "phone": item.get("CNTCT_TEL", "").strip(),
        "homepage": item.get("HOMEPAGE_URL", "").strip(),
        "transport_info": item.get("TRFC_INFO", "").strip(),

        # Operating Hours
        "operating_hours": item.get("USAGE_DAY_WEEK_AND_TIME", "").strip(),
        "holidays": item.get("HLDY_INFO", "").strip(),
        "admission_fee": item.get("USAGE_AMOUNT", "").strip(),

        # Accessibility
        "accessibility": accessibility,

        # Images
        "image_url": item.get("MAIN_IMG_NORMAL", "").strip(),
        "thumbnail_url": item.get("MAIN_IMG_THUMB", "").strip(),

        # Full description (can be very long)
        "description": item.get("ITEMCNTNTS", "").strip()[:500],  # Truncate for sanity
    }


# ─── ACCESSIBILITY-FOCUSED EXTRACT ──────────────────────────────────────────

def extract_accessibility_data(clean_items: list[dict]) -> dict:
    """
    Generate an accessibility-focused summary across all attractions.
    """
    with_accessibility = [i for i in clean_items if i["accessibility"]["has_data"]]
    without_accessibility = [i for i in clean_items if not i["accessibility"]["has_data"]]

    # Feature frequency
    feature_counts = {}
    for item in with_accessibility:
        for feat in item["accessibility"]["features"]:
            feature_counts[feat] = feature_counts.get(feat, 0) + 1

    # Top accessible places (by feature count)
    top_accessible = sorted(
        with_accessibility,
        key=lambda x: x["accessibility"]["feature_count"],
        reverse=True
    )[:20]

    # By district
    district_stats = {}
    for item in clean_items:
        district = item["district"] or "Unknown"
        if district not in district_stats:
            district_stats[district] = {"total": 0, "with_accessibility_info": 0, "places": []}
        district_stats[district]["total"] += 1
        if item["accessibility"]["has_data"]:
            district_stats[district]["with_accessibility_info"] += 1
            district_stats[district]["places"].append({
                "id": item["id"],
                "title": item["title"],
                "score": item["accessibility"]["score"],
                "features": item["accessibility"]["features"],
            })

    return {
        "meta": {
            "generated_at": datetime.now(timezone.utc).isoformat(),
            "total_attractions": len(clean_items),
            "with_accessibility_data": len(with_accessibility),
            "without_accessibility_data": len(without_accessibility),
            "coverage_pct": round(len(with_accessibility) / len(clean_items) * 100, 1) if clean_items else 0,
        },
        "feature_frequency": dict(sorted(feature_counts.items(), key=lambda x: x[1], reverse=True)),
        "top_accessible_places": [
            {
                "id": p["id"],
                "title": p["title"],
                "district": p["district"],
                "address": p["address"],
                "lat": p["lat"],
                "lng": p["lng"],
                "accessibility_score": p["accessibility"]["score"],
                "features": p["accessibility"]["features"],
                "raw_accessibility": p["accessibility"]["raw"],
                "image_url": p["image_url"],
            }
            for p in top_accessible
        ],
        "by_district": district_stats,
    }


# ─── MAIN ────────────────────────────────────────────────────────────────────

def main():
    # 1. Fetch all raw data
    raw_items = fetch_all_attractions()

    # 2. Ensure output directory exists
    os.makedirs(OUTPUT_DIR, exist_ok=True)

    # 3. Save raw data
    raw_path = os.path.join(OUTPUT_DIR, "busan_attractions_raw.json")
    with open(raw_path, "w", encoding="utf-8") as f:
        json.dump({
            "fetched_at": datetime.now(timezone.utc).isoformat(),
            "total_count": len(raw_items),
            "items": raw_items,
        }, f, ensure_ascii=False, indent=2)
    print(f"\n📄 Raw data saved → {raw_path}")

    # 4. Clean & structure
    clean_items = [clean_attraction(item) for item in raw_items]
    clean_path = os.path.join(OUTPUT_DIR, "busan_attractions_clean.json")
    with open(clean_path, "w", encoding="utf-8") as f:
        json.dump({
            "generated_at": datetime.now(timezone.utc).isoformat(),
            "total_count": len(clean_items),
            "items": clean_items,
        }, f, ensure_ascii=False, indent=2)
    print(f"📄 Clean data saved → {clean_path}")

    # 5. Accessibility extract
    accessibility_data = extract_accessibility_data(clean_items)
    acc_path = os.path.join(OUTPUT_DIR, "busan_accessibility.json")
    with open(acc_path, "w", encoding="utf-8") as f:
        json.dump(accessibility_data, f, ensure_ascii=False, indent=2)
    print(f"📄 Accessibility data saved → {acc_path}")

    # 6. Print summary
    meta = accessibility_data["meta"]
    print("\n" + "━" * 60)
    print("  SUMMARY")
    print("━" * 60)
    print(f"  Total Attractions:          {meta['total_attractions']}")
    print(f"  With Accessibility Info:    {meta['with_accessibility_data']}")
    print(f"  Without Accessibility Info: {meta['without_accessibility_data']}")
    print(f"  Coverage:                   {meta['coverage_pct']}%")
    print()

    print("  Accessibility Feature Frequency:")
    for feat, count in accessibility_data["feature_frequency"].items():
        bar = "█" * min(count, 40)
        print(f"    {feat:25s} {count:3d}  {bar}")
    print()

    print("  Top 10 Most Accessible Places:")
    for i, p in enumerate(accessibility_data["top_accessible_places"][:10], 1):
        print(f"    {i:2d}. {p['title'][:40]:40s}  score={p['accessibility_score']:3d}%  features={len(p['features'])}")
    print()
    print("━" * 60)
    print("✅ Done!")


if __name__ == "__main__":
    main()
