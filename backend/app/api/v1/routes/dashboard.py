from datetime import date, timedelta

from fastapi import APIRouter, Query
from sqlalchemy import func, select

from app.api.dependencies import CurrentUser, DatabaseSession
from app.models.security_alert import SecurityAlert
from app.models.security_log import SecurityLog
from app.models.indicator import ThreatIndicator
from app.schemas.dashboard import (
    DashboardSummaryResponse,
    SeverityDistributionResponse,
    ThreatTrendResponse
)


router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)
@router.get(
    "/summary",
    response_model=DashboardSummaryResponse
)
def get_dashboard_summary(
    current_user: CurrentUser,
    database: DatabaseSession
):
    """Return the current user's main security statistics."""

    total_logs = database.scalar(
        select(func.count(SecurityLog.id)).where(
            SecurityLog.created_by == current_user.id
        )
    ) or 0

    total_alerts = database.scalar(
        select(func.count(SecurityAlert.id)).where(
            SecurityAlert.created_by == current_user.id
        )
    ) or 0

    open_alerts = database.scalar(
        select(func.count(SecurityAlert.id)).where(
            SecurityAlert.created_by == current_user.id,
            SecurityAlert.status == "open"
        )
    ) or 0

    high_risk_alerts = database.scalar(
        select(func.count(SecurityAlert.id)).where(
            SecurityAlert.created_by == current_user.id,
            SecurityAlert.risk_score >= 75
        )
    ) or 0

    active_indicators = database.scalar(
        select(func.count(ThreatIndicator.id)).where(
            ThreatIndicator.created_by == current_user.id,
            ThreatIndicator.is_active.is_(True)
        )
    ) or 0

    return {
        "total_logs": total_logs,
        "total_alerts": total_alerts,
        "open_alerts": open_alerts,
        "high_risk_alerts": high_risk_alerts,
        "active_indicators": active_indicators
    }
@router.get(
    "/severity-distribution",
    response_model=SeverityDistributionResponse
)
def get_severity_distribution(
    current_user: CurrentUser,
    database: DatabaseSession
):
    """Return the number of alerts at each severity level."""

    # Start every severity count at zero
    distribution = {
        "low": 0,
        "medium": 0,
        "high": 0,
        "critical": 0
    }

    # Group the user's alerts by severity and count them
    results = database.execute(
        select(
            SecurityAlert.severity,
            func.count(SecurityAlert.id)
        )
        .where(SecurityAlert.created_by == current_user.id)
        .group_by(SecurityAlert.severity)
    ).all()

    # Add the database counts to the response
    for severity, count in results:
        if severity in distribution:
            distribution[severity] = count

    return distribution
@router.get(
    "/threat-trend",
    response_model=ThreatTrendResponse
)
def get_threat_trend(
    current_user: CurrentUser,
    database: DatabaseSession,
    days: int = Query(default=30, ge=1, le=365)
):
    """Return daily log and alert totals for the selected period."""

    # Include today and the previous selected days
    start_date = date.today() - timedelta(days=days - 1)

    # Count security logs for each date
    log_results = database.execute(
        select(
            func.date(SecurityLog.occurred_at),
            func.count(SecurityLog.id)
        )
        .where(
            SecurityLog.created_by == current_user.id,
            func.date(SecurityLog.occurred_at) >= start_date
        )
        .group_by(func.date(SecurityLog.occurred_at))
    ).all()

    # Count security alerts for each date
    alert_results = database.execute(
        select(
            func.date(SecurityAlert.detected_at),
            func.count(SecurityAlert.id)
        )
        .where(
            SecurityAlert.created_by == current_user.id,
            func.date(SecurityAlert.detected_at) >= start_date
        )
        .group_by(func.date(SecurityAlert.detected_at))
    ).all()

    # Convert database results into date-to-count dictionaries
    log_counts = {
        result_date: count
        for result_date, count in log_results
    }

    alert_counts = {
        result_date: count
        for result_date, count in alert_results
    }

    # Add every date, including dates with zero activity
    trend_data = []

    for day_number in range(days):
        current_date = start_date + timedelta(days=day_number)

        trend_data.append({
            "date": current_date,
            "logs": log_counts.get(current_date, 0),
            "alerts": alert_counts.get(current_date, 0)
        })

    return {
        "days": days,
        "data": trend_data
    }