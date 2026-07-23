from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field

class DuribalTripBase(BaseModel):
    receipt_time: datetime | None = Field(None, description="Trip receipt/booking timestamp")
    dispatch_time: datetime | None = Field(None, description="Vehicle dispatch timestamp")
    pickup_time: datetime | None = Field(None, description="Passenger pickup timestamp")
    dropoff_time: datetime | None = Field(None, description="Passenger dropoff timestamp")
    cancel_time: datetime | None = Field(None, description="Cancellation timestamp")
    destination_address: str | None = Field(None, description="Destination address string")
    destination_dong: str | None = Field(None, description="Administrative dong name")
    dest_lat: float = Field(..., description="Destination latitude coordinate")
    dest_lng: float = Field(..., description="Destination longitude coordinate")
    wheelchair_status: str | None = Field(None, description="Wheelchair status or equipment type")

class DuribalTripCreate(DuribalTripBase):
    pass

class DuribalTripResponse(DuribalTripBase):
    id: int

    model_config = ConfigDict(from_attributes=True)
