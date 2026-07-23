# Backend Domain Specs & API Specifications

## Domain 1: Infrastructure POIs (`app/modules/infrastructure`)
- **Table Name**: `infrastructure`
- **Fields**:
  - `id`: Integer (Primary Key)
  - `category`: String (e.g., `toilet`, `parking`, `elevator`, `store`, `charging_station`)
  - `facility_name`: String
  - `address`: String
  - `lat`: Float
  - `lng`: Float
  - `is_barrier_free`: Boolean
  - `details`: JSONB / Dict (Extended features like entrance ramp, wheelchair toilet, threshold height)
- **Endpoint**: `GET /api/infrastructure`
  - Query parameters: `category: str | None`, `is_barrier_free: bool | None`

## Domain 2: Duribal Special Transit Trips (`app/modules/trips`)
- **Table Name**: `duribal_trips`
- **Fields**:
  - `id`: Integer (Primary Key)
  - `receipt_time`: DateTime
  - `dispatch_time`: DateTime (Optional)
  - `pickup_time`: DateTime (Optional)
  - `dropoff_time`: DateTime
  - `cancel_time`: DateTime (Optional)
  - `destination_address`: String
  - `destination_dong`: String
  - `dest_lat`: Float
  - `dest_lng`: Float
  - `wheelchair_status`: String (e.g., `wheelchair_user`, `non_wheelchair`)
- **Endpoint**: `GET /api/trips/replay`
  - Query parameters: `start_time: datetime`, `end_time: datetime`
