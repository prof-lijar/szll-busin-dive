from sqlalchemy.orm import Session
from app.modules.infrastructure.models import Infrastructure

def get_infrastructure_list(
    db: Session,
    category: str | None = None,
    is_barrier_free: bool | None = None,
    skip: int = 0,
    limit: int = 1000
) -> list[Infrastructure]:
    query = db.query(Infrastructure)
    
    if category:
        query = query.filter(Infrastructure.category == category)
    if is_barrier_free is not None:
        query = query.filter(Infrastructure.is_barrier_free == is_barrier_free)
        
    return query.offset(skip).limit(limit).all()
