from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.db.base import Base
from app.db.session import engine
from app.modules.infrastructure.router import router as infrastructure_router
from app.modules.trips.router import router as trips_router
from app.modules.governor_agent.router import router as governor_agent_router

# Create database tables automatically on startup if they do not exist
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    openapi_url=f"{settings.API_PREFIX}/openapi.json",
    docs_url=f"{settings.API_PREFIX}/docs"
)

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include modular feature routers under /api prefix
app.include_router(infrastructure_router, prefix=settings.API_PREFIX)
app.include_router(trips_router, prefix=settings.API_PREFIX)
app.include_router(governor_agent_router, prefix=settings.API_PREFIX)

@app.get("/health", tags=["Health"])
def health_check():
    return {"status": "ok", "project": settings.PROJECT_NAME, "version": settings.VERSION}
