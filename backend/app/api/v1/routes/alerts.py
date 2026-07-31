from fastapi import APIRouter, HTTPException, Query, status
from sqlalchemy import func, select

from app.api.dependencies import CurrentUser, DatabaseSession
from app.models.security_alert import SecurityAlert
from app.schemas.security_alert import (
    SecurityAlertListResponse,
    SecurityAlertResponse,
    SecurityAlertStatusUpdate
)

router = APIRouter(
    prefix="/alerts",
    tags=["Security Alerts"]
)


@router.get(
    "",
    response_model=SecurityAlertListResponse
)
def get_security_alerts(
    current_user: CurrentUser,
    database: DatabaseSession,

    severity: str | None = Query(default=None),
    status: str | None = Query(default=None),

    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100)
):
    """Return the current user's security alerts."""

    # Users can view only their own alerts
    statement = select(SecurityAlert).where(
        SecurityAlert.created_by == current_user.id
    )

    # Optional severity filter
    if severity:
        statement = statement.where(
            SecurityAlert.severity == severity
        )

    # Optional status filter
    if status:
        statement = statement.where(
            SecurityAlert.status == status
        )

    # Count all matching alerts before pagination
    count_statement = select(func.count()).select_from(
        statement.subquery()
    )
    total = database.scalar(count_statement) or 0

    # Calculate how many alerts to skip
    offset = (page - 1) * page_size

    # Display the newest alerts first
    statement = (
        statement
        .order_by(SecurityAlert.detected_at.desc())
        .offset(offset)
        .limit(page_size)
    )

    alerts = database.scalars(statement).all()

    return {
        "total": total,
        "page": page,
        "page_size": page_size,
        "items": alerts
    }
@router.patch(
    "/{alert_id}/status",
    response_model=SecurityAlertResponse
)
def update_security_alert_status(
    alert_id: int,
    alert_data: SecurityAlertStatusUpdate,
    current_user: CurrentUser,
    database: DatabaseSession
):
    """Update an alert to open, investigating, or resolved."""

    statement = select(SecurityAlert).where(
        SecurityAlert.id == alert_id,
        SecurityAlert.created_by == current_user.id
    )

    security_alert = database.scalar(statement)

    if security_alert is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Security alert not found"
        )

    security_alert.status = alert_data.status

    database.commit()
    database.refresh(security_alert)

    return security_alert