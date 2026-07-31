from fastapi import APIRouter

from app.api.v1.routes import (
    alerts,
    auth,
    dashboard,
    health,
    indicators,
    logs
)


# Main router containing all version-one APIs
api_router = APIRouter()

api_router.include_router(health.router)
api_router.include_router(auth.router)
api_router.include_router(indicators.router)
api_router.include_router(logs.router)
api_router.include_router(alerts.router)
api_router.include_router(dashboard.router)