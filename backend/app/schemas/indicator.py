from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class IndicatorCreate(BaseModel):
    """Data required to create a threat indicator."""

    # Only these indicator types are accepted
    indicator_type: Literal["ip", "domain", "url", "file_hash"]

    value: str = Field(min_length=1, max_length=2048)
    threat_type: str = Field(min_length=2, max_length=100)

    # Only these severity levels are accepted
    severity: Literal["low", "medium", "high", "critical"]

    confidence_score: int = Field(default=50, ge=0, le=100)
    source: str = Field(default="manual", max_length=100)
    description: str | None = Field(default=None, max_length=2000)

class IndicatorUpdate(BaseModel):
    """Fields that can be updated."""

    indicator_type: Literal["ip", "domain", "url", "file_hash"] | None = None
    value: str | None = Field(default=None, min_length=1, max_length=2048)
    threat_type: str | None = Field(default=None, min_length=2, max_length=100)
    severity: Literal["low", "medium", "high", "critical"] | None = None
    confidence_score: int | None = Field(default=None, ge=0, le=100)
    source: str | None = Field(default=None, min_length=1, max_length=100)
    description: str | None = Field(default=None, max_length=2000)
    is_active: bool | None = None

class IndicatorResponse(BaseModel):
    """Threat indicator information returned by the API."""

    id: int
    indicator_type: str
    value: str
    threat_type: str
    severity: str
    confidence_score: int
    source: str
    description: str | None
    created_by: int
    is_active: bool
    first_seen: datetime
    last_seen: datetime
    created_at: datetime
    updated_at: datetime

    # Allows Pydantic to read a SQLAlchemy object
    model_config = ConfigDict(from_attributes=True)
class IndicatorListResponse(BaseModel):
    """Paginated list of threat indicators."""

    # Total indicators matching the filters
    total: int

    # Current page information
    page: int
    page_size: int

    # Indicators returned on this page
    items: list[IndicatorResponse]
