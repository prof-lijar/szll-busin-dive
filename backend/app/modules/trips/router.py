from datetime import datetime
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.modules.trips.schemas import DuribalTripResponse
from app.modules.trips.service import get_trips_for_replay

router = APIRouter(prefix="/trips", tags=["Duribal Trips"])

@router.get("/replay", response_model=list[DuribalTripResponse], summary="Replay Duribal trip dropoffs within time window")
def replay_trips(
    start_time: datetime | None = Query(None, description="Replay window start timestamp (ISO format)"),
    end_time: datetime | None = Query(None, description="Replay window end timestamp (ISO format)"),
    limit: int = Query(5000, le=10000),
    db: Session = Depends(get_db)
):
    return get_trips_for_replay(db, start_time=start_time, end_time=end_time, limit=limit)
