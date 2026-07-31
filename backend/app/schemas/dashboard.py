from pydantic import BaseModel
from datetime import date

class DashboardSummaryResponse(BaseModel):
    """Main security statistics displayed on the dashboard."""

    total_logs: int
    total_alerts: int
    open_alerts: int
    high_risk_alerts: int
    active_indicators: int

class SeverityDistributionResponse(BaseModel):
    """Number of alerts belonging to each severity level."""

    low: int
    medium: int
    high: int
    critical: int

class ThreatTrendPoint(BaseModel):
    """Log and alert totals for one day."""

    date: date
    logs: int
    alerts: int

class ThreatTrendResponse(BaseModel):
    """Daily log and alert statistics for the selected period."""

    days: int
    data: list[ThreatTrendPoint]