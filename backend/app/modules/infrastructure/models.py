from sqlalchemy import Column, Integer, String, Float, Boolean, JSON
from app.db.base import Base

class Infrastructure(Base):
    __tablename__ = "infrastructure"

    id = Column(Integer, primary_key=True, index=True)
    category = Column(String, index=True, nullable=False)  # toilet, parking, elevator, store, charging_station
    facility_name = Column(String, index=True, nullable=False)
    address = Column(String, nullable=True)
    lat = Column(Float, nullable=False, index=True)
    lng = Column(Float, nullable=False, index=True)
    is_barrier_free = Column(Boolean, default=True, index=True)
    details = Column(JSON, nullable=True)  # JSONB dictionary for extra attributes (ramps, thresholds, elevators)

    def __repr__(self):
        return f"<Infrastructure(id={self.id}, name='{self.facility_name}', category='{self.category}')>"
