# Backend Coding Standards

## Python & FastAPI Guidelines

### 1. Code Style & Typing
- Use Python 3.11 explicit type hints (`str | None` syntax, `list[dict]` built-in generics).
- Function signatures must include return type hints.
- Keep helper logic modular inside `service.py` files.

### 2. Pydantic Models (v2)
- Use `ConfigDict(from_attributes=True)` for SQLAlchemy model serialization.
- Provide descriptive `Field` descriptions for automatic OpenAPI documentation.

### 3. Database & Transactions
- Never commit inside helper loops; perform bulk operations or explicit service-level commits.
- Use unified English column names matching the system database schema.
- Always use `get_db` dependency in FastAPI endpoints for clean session cleanup.

### 4. Error Handling & HTTP Statuses
- Use FastAPI `HTTPException` with meaningful error detail strings.
- Return standard HTTP 404 for missing entities and HTTP 400 for bad query parameters.

### 5. CORS & Security
- Keep allowed origins configured via environment variables in `core/config.py`.
