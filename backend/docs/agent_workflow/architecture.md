# Backend Architecture Guidelines

## Architecture Overview
The backend application is built using **FastAPI (Python 3.11)** with **SQLAlchemy 2.0** ORM and **Pydantic v2**.
It follows a **Modular Feature Isolation Architecture** to maintain clean boundaries as the codebase scales.

```
backend/app/
  ├── core/                # Global configuration, security, constants
  │     └── config.py
  ├── db/                  # Core DB engine, base class, session management
  │     ├── base.py
  │     └── session.py
  ├── modules/             # Feature domain modules (Isolated business domains)
  │     ├── infrastructure/# POI static accessibility barrier-free domain
  │     │     ├── models.py
  │     │     ├── schemas.py
  │     │     ├── service.py
  │     │     └── router.py
  │     └── trips/         # Duribal special transit dynamic replay domain
  │           ├── models.py
  │           ├── schemas.py
  │           ├── service.py
  │           └── router.py
  └── main.py              # Application entrypoint & middleware assembly
```

## Layer Responsibilities

1. **Router Layer (`router.py`)**:
   - Defines HTTP routes, status codes, query/path parameters, and OpenAPI tags.
   - Delegates all business logic and DB access to the Service layer.

2. **Service Layer (`service.py`)**:
   - Implements business logic, filtering, windowing, aggregation, and query execution.
   - Accepts SQLAlchemy `Session` instance dependency injection.

3. **Data Model Layer (`models.py`)**:
   - Inherits from `Base` (`db/base.py`).
   - Defines database tables and schema in normalized English column naming formats.

4. **Schema Layer (`schemas.py`)**:
   - Pydantic models for request validation and response serialization (`from_attributes = True`).

5. **DB Layer (`db/session.py`)**:
   - Manages connection pools and FastAPI yield dependency `get_db()`.
