from typing import Any
from pydantic import BaseModel, ConfigDict, Field

class InfrastructureBase(BaseModel):
    category: str = Field(..., description="Infrastructure category (e.g., toilet, parking, elevator, store, charging_station)")
    facility_name: str = Field(..., description="Name of the facility")
    address: str | None = Field(None, description="Physical address")
    lat: float = Field(..., description="Latitude coordinate")
    lng: float = Field(..., description="Longitude coordinate")
    is_barrier_free: bool = Field(True, description="Barrier-free accessibility flag")
    details: dict[str, Any] | None = Field(None, description="Extra barrier-free facility attributes")

class InfrastructureCreate(InfrastructureBase):
    pass

class InfrastructureResponse(InfrastructureBase):
    id: int

    model_config = ConfigDict(from_attributes=True)
