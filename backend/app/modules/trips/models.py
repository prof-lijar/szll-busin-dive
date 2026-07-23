from sqlalchemy import Column, Integer, String, Float, DateTime
from app.db.base import Base

class DuribalTrip(Base):
    __tablename__ = "duribal_trips"

    id = Column(Integer, primary_key=True, index=True)
    receipt_time = Column(DateTime, nullable=True, index=True)
    dispatch_time = Column(DateTime, nullable=True)
    pickup_time = Column(DateTime, nullable=True)
    dropoff_time = Column(DateTime, nullable=True, index=True)
    cancel_time = Column(DateTime, nullable=True)
    destination_address = Column(String, nullable=True)
    destination_dong = Column(String, nullable=True, index=True)
    dest_lat = Column(Float, nullable=False, index=True)
    dest_lng = Column(Float, nullable=False, index=True)
    wheelchair_status = Column(String, nullable=True)  # wheelchair_user, non_wheelchair, etc.

    def __repr__(self):
        return f"<DuribalTrip(id={self.id}, dropoff_time='{self.dropoff_time}', dest_address='{self.destination_address}')>"
