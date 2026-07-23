import os
import sys
import glob
import json
import pandas as pd
import numpy as np
from pathlib import Path
from datetime import datetime
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Add parent directory to sys.path to import backend modules if needed
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "backend")))

# Load environment file
root_dir = Path(__file__).resolve().parent.parent
env_mode = os.getenv("ENVIRONMENT", "development").lower()
target_env = ".env.production" if env_mode == "production" else ".env.development"
for env_path in [root_dir / target_env, root_dir / ".env"]:
    if env_path.exists():
        load_dotenv(dotenv_path=env_path, override=False)
        break

# Determine Database Connection URL (Container or Local Host fallback on Port 5001)
DATABASE_URL = os.getenv("LOCAL_DATABASE_URL") or os.getenv("DATABASE_URL")
if not DATABASE_URL or "@db:" in DATABASE_URL:
    # If running directly on host, adjust container host 'db' to 'localhost:5001'
    DATABASE_URL = os.getenv("LOCAL_DATABASE_URL", "postgresql://postgres:postgres@localhost:5001/accessibility_db")

DATASETS_DIR = os.getenv("DATASETS_DIR", os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "datasets")))

def clean_val(val):
    if pd.isna(val) or val is None or str(val).strip() in ["nan", "NaN", "None", "", "null"]:
        return None
    return str(val).strip()

def clean_float(val):
    try:
        if pd.isna(val) or val is None:
            return None
        return float(val)
    except (ValueError, TypeError):
        return None

def clean_dt(val):
    if pd.isna(val) or val is None:
        return None
    try:
        dt = pd.to_datetime(val)
        if pd.isna(dt):
            return None
        return dt.to_pydatetime()
    except Exception:
        return None

def seed_duribal_trips(engine):
    print("--> Processing Duribal Special Transit Trips Dataset...")
    file_pattern = os.path.join(DATASETS_DIR, "*두리발운행데이터*.xlsx")
    matched_files = glob.glob(file_pattern)
    if not matched_files:
        print("    [!] No Duribal trip file found matching pattern.")
        return

    file_path = matched_files[0]
    print(f"    Reading file: {os.path.basename(file_path)}")
    df = pd.read_excel(file_path)

    trips_data = []
    for _, row in df.iterrows():
        # In Duribal dataset, X is Latitude (~35.18) and Y is Longitude (~129.20)
        dest_lat = clean_float(row.get("목적지X좌표"))
        dest_lng = clean_float(row.get("목적지Y좌표"))
        
        # Skip records without valid destination coordinates
        if dest_lat is None or dest_lng is None:
            continue
            
        trips_data.append({
            "receipt_time": clean_dt(row.get("접수시간")),
            "dispatch_time": clean_dt(row.get("배차시간")),
            "pickup_time": clean_dt(row.get("승차시간")),
            "dropoff_time": clean_dt(row.get("하차시간")),
            "cancel_time": clean_dt(row.get("취소시간")),
            "destination_address": clean_val(row.get("목적지주소")),
            "destination_dong": clean_val(row.get("목적지행정동")),
            "dest_lat": dest_lat,
            "dest_lng": dest_lng,
            "wheelchair_status": clean_val(row.get("휠체어여부")),
        })

    if trips_data:
        trips_df = pd.DataFrame(trips_data)
        trips_df.to_sql("duribal_trips", con=engine, if_exists="append", index=False)
        print(f"    [+] Successfully inserted {len(trips_data)} duribal trip records.")

def seed_infrastructure(engine):
    print("--> Processing Infrastructure Static Barrier-Free POIs...")
    poi_files = [
        ("*장애인 화장실*.xlsx", "toilet"),
        ("*장애인 주차장*.xlsx", "parking"),
        ("*장애인용 승강기*.xlsx", "elevator"),
        ("*휠체어 충전소*.xlsx", "charging_station"),
        ("*무장애가게*.xlsx", "store"),
        ("*음식점*.xlsx", "restaurant"),
    ]

    total_inserted = 0

    for pattern, category in poi_files:
        matched = glob.glob(os.path.join(DATASETS_DIR, pattern))
        if not matched:
            print(f"    [!] File pattern '{pattern}' not found. Skipping.")
            continue

        file_path = matched[0]
        print(f"    Reading {category} POIs from: {os.path.basename(file_path)}")
        df = pd.read_excel(file_path)

        poi_records = []
        for _, row in df.iterrows():
            facility_name = clean_val(row.get("시설물명")) or clean_val(row.get("상호명")) or f"Songjeong {category.title()}"
            address = clean_val(row.get("소재지 주소")) or clean_val(row.get("도로명주소")) or clean_val(row.get("지번주소"))
            lat = clean_float(row.get("위도"))
            lng = clean_float(row.get("경도"))

            if lat is None or lng is None:
                continue

            # Build details JSON object for special barrier-free attributes
            details = {}
            if category == "store":
                for col in ["일층", "경사로", "입구턱", "입구무턱", "테이블석", "화장실턱", "화장실무턱", "장애인화장실", "엘리베이터", "주차장", "장애인주차장", "테이크아웃"]:
                    if col in row and not pd.isna(row[col]):
                        details[col] = str(row[col])

            poi_records.append({
                "category": category,
                "facility_name": facility_name,
                "address": address,
                "lat": lat,
                "lng": lng,
                "is_barrier_free": True,
                "details": json.dumps(details, ensure_ascii=False) if details else None
            })

        if poi_records:
            poi_df = pd.DataFrame(poi_records)
            poi_df.to_sql("infrastructure", con=engine, if_exists="append", index=False)
            total_inserted += len(poi_records)
            print(f"    [+] Inserted {len(poi_records)} records for category '{category}'.")
        else:
            print(f"    [!] 0 valid records for '{category}' (Identified Blindspot in Songjeong-dong raw dataset).")

    print(f"--> Completed Infrastructure Seeding. Total: {total_inserted} POIs inserted.")

def main():
    print(f"Starting Database Ingestion to {DATABASE_URL}...")
    try:
        engine = create_engine(DATABASE_URL)
        
        # Ensure schema tables exist by executing create_all via backend models
        from app.db.base import Base
        from app.modules.infrastructure.models import Infrastructure
        from app.modules.trips.models import DuribalTrip
        Base.metadata.create_all(bind=engine)

        seed_duribal_trips(engine)
        seed_infrastructure(engine)
        print("[OK] Database Seeding Finished Successfully!")
    except Exception as e:
        print(f"[X] Database Ingestion Failed: {e}", file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    main()
