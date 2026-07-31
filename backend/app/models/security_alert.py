from datetime import datetime

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text
)
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy.sql import func

from app.core.database import Base


class SecurityAlert(Base):
    """A security warning created after detecting suspicious activity."""

    __tablename__ = "security_alerts"

    # Ensure that the risk score is always between 0 and 100
    __table_args__ = (
        CheckConstraint(
            "risk_score >= 0 AND risk_score <= 100",
            name="ck_security_alerts_risk_score"
        ),
    )

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True
    )

    # Security log that caused this alert
    security_log_id: Mapped[int] = mapped_column(
        ForeignKey("security_logs.id"),
        nullable=False,
        index=True
    )

    # Threat indicator that matched the log
    # It is optional because future rule-based alerts may not use an indicator
    threat_indicator_id: Mapped[int | None] = mapped_column(
        ForeignKey("threat_indicators.id"),
        nullable=True,
        index=True
    )

    title: Mapped[str] = mapped_column(
        String(200),
        nullable=False
    )

    description: Mapped[str | None] = mapped_column(
        Text,
        nullable=True
    )

    severity: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        index=True
    )

    risk_score: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )

    # Explains why ShieldOps generated this alert
    detection_reason: Mapped[str] = mapped_column(
        String(500),
        nullable=False
    )

    # Possible values later: open, investigating, resolved
    status: Mapped[str] = mapped_column(
        String(20),
        default="open",
        nullable=False,
        index=True
    )

    # User whose submitted log produced the alert
    created_by: Mapped[int] = mapped_column(
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    detected_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )