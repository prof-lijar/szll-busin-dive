from datetime import datetime
from sqlalchemy.orm import Session
from app.modules.trips.models import DuribalTrip

def get_trips_for_replay(
    db: Session,
    start_time: datetime | None = None,
    end_time: datetime | None = None,
    limit: int = 5000
) -> list[DuribalTrip]:
    query = db.query(DuribalTrip)
    
    if start_time and end_time:
        query = query.filter(
            (DuribalTrip.dropoff_time >= start_time) & (DuribalTrip.dropoff_time <= end_time)
        )
    elif start_time:
        query = query.filter(DuribalTrip.dropoff_time >= start_time)
    elif end_time:
        query = query.filter(DuribalTrip.dropoff_time <= end_time)

    return query.order_by(DuribalTrip.dropoff_time.asc()).limit(limit).all()
