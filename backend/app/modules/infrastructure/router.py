from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.modules.infrastructure.schemas import InfrastructureResponse
from app.modules.infrastructure.service import get_infrastructure_list

router = APIRouter(prefix="/infrastructure", tags=["Infrastructure"])

@router.get("", response_model=list[InfrastructureResponse], summary="Get static barrier-free POI data")
def read_infrastructure(
    category: str | None = Query(None, description="Filter by category (e.g. toilet, parking, elevator, store, charging_station)"),
    is_barrier_free: bool | None = Query(None, description="Filter by barrier-free status"),
    skip: int = Query(0, ge=0),
    limit: int = Query(1000, le=5000),
    db: Session = Depends(get_db)
):
    return get_infrastructure_list(db, category=category, is_barrier_free=is_barrier_free, skip=skip, limit=limit)
