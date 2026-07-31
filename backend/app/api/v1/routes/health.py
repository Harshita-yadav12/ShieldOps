from fastapi import APIRouter, HTTPException, status

from app.core.config import settings
from app.core.database import is_database_connected


router = APIRouter(
    prefix="/health",
    tags=["Health"]
)


@router.get("")
def health_check():
    """Check whether the backend is working."""

    return {
        "status": "healthy",
        "service": f"{settings.APP_NAME} Backend",
        "version": settings.APP_VERSION
    }


@router.get("/database")
def database_health_check():
    """Check whether PostgreSQL is connected."""

    if not is_database_connected():
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database connection failed"
        )

    return {
        "status": "healthy",
        "database": "PostgreSQL",
        "connected": True
    }