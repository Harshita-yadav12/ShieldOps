from datetime import datetime

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
    func
)
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class ThreatIndicator(Base):
    """Store a cybersecurity threat indicator."""

    __tablename__ = "threat_indicators"

    # Prevent the same indicator from being stored twice
    __table_args__ = (
        UniqueConstraint(
            "indicator_type",
            "value",
            name="uq_indicator_type_value"
        ),
        CheckConstraint(
            "confidence_score >= 0 AND confidence_score <= 100",
            name="ck_indicator_confidence_score"
        ),
    )

    # Unique database ID
    id: Mapped[int] = mapped_column(
        primary_key=True,
        index=True
    )

    # Type: ip, domain, url or file_hash
    indicator_type: Mapped[str] = mapped_column(
        String(30),
        index=True
    )

    # Actual suspicious value
    value: Mapped[str] = mapped_column(
        String(2048),
        index=True
    )

    # Example: malware, phishing or ransomware
    threat_type: Mapped[str] = mapped_column(
        String(100)
    )

    # low, medium, high or critical
    severity: Mapped[str] = mapped_column(
        String(20),
        index=True
    )

    # Confidence that the indicator is dangerous: 0–100
    confidence_score: Mapped[int] = mapped_column(
        Integer,
        default=50
    )

    # Where the information came from
    source: Mapped[str] = mapped_column(
        String(100),
        default="manual"
    )

    # Additional information about the threat
    description: Mapped[str | None] = mapped_column(
        Text,
        nullable=True
    )

    # The user who added this indicator
    created_by: Mapped[int] = mapped_column(
        ForeignKey("users.id"),
        index=True
    )

    # Whether the threat is currently active
    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True
    )

    first_seen: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    last_seen: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )