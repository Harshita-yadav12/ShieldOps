from datetime import datetime

from pydantic import BaseModel, ConfigDict
from typing import Literal

class SecurityAlertResponse(BaseModel):
    """A security alert returned by the API."""

    id: int
    security_log_id: int
    threat_indicator_id: int | None

    title: str
    description: str | None

    severity: str
    risk_score: int
    detection_reason: str
    status: str

    created_by: int
    detected_at: datetime

    # Allows Pydantic to read data from a SQLAlchemy object
    model_config = ConfigDict(from_attributes=True)


class SecurityAlertListResponse(BaseModel):
    """Paginated list of security alerts."""

    total: int
    page: int
    page_size: int
    items: list[SecurityAlertResponse]

class SecurityAlertStatusUpdate(BaseModel):
    """Information required to update an alert's status."""

    status: Literal["open", "investigating", "resolved"]