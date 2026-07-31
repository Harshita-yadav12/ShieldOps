from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class SecurityLogCreate(BaseModel):
    """Data required to submit a security log."""

    source_ip: str = Field(min_length=3, max_length=45)
    event_type: str = Field(min_length=2, max_length=100)
    username: str | None = Field(default=None, max_length=100)

    action: Literal["allowed", "blocked", "failed"]

    request_path: str | None = Field(default=None, max_length=2048)
    status_code: int | None = Field(default=None, ge=100, le=599)
    raw_log: str | None = None
    occurred_at: datetime

class SecurityLogResponse(BaseModel):
    """Security log returned by the API."""

    id: int
    source_ip: str
    event_type: str
    username: str | None
    action: str
    request_path: str | None
    status_code: int | None
    raw_log: str | None
    created_by: int
    occurred_at: datetime
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class SecurityLogListResponse(BaseModel):
    """Paginated list of security logs."""

    total: int
    page: int
    page_size: int
    items: list[SecurityLogResponse]

class SecurityLogListResponse(BaseModel):
    """Paginated list of security logs."""

    total: int
    page: int
    page_size: int
    items: list[SecurityLogResponse]
    
class SecurityLogBulkUploadResponse(BaseModel):
    """Result returned after uploading multiple security logs."""

    filename: str
    total_rows: int
    created_logs: int
    created_alerts: int