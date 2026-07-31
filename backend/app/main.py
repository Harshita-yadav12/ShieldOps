from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.router import api_router
from app.core.config import settings


# Create the ShieldOps application
app = FastAPI(
    title=f"{settings.APP_NAME} API",
    description="Backend API for the ShieldOps cybersecurity platform",
    version=settings.APP_VERSION,
    debug=settings.DEBUG,
)


# Allow the React frontend to communicate with FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    """Confirm that the ShieldOps API is running."""

    return {
        "message": f"{settings.APP_NAME} API is running"
    }


# Connect all version-one API routes
app.include_router(
    api_router,
    prefix=settings.API_V1_PREFIX,
)