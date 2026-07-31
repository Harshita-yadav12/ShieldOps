from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class SecurityLog(Base):
    """Activity recorded by a system, application or network."""

    __tablename__ = "security_logs"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True
    )

    # IP address from which the activity originated
    source_ip: Mapped[str] = mapped_column(
        String(45),
        nullable=False,
        index=True
    )

    # Type of activity, such as login_failed or file_access
    event_type: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
        index=True
    )

    username: Mapped[str | None] = mapped_column(
        String(100),
        nullable=True
    )

    # Whether the activity was allowed, blocked or failed
    action: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )

    request_path: Mapped[str | None] = mapped_column(
        String(2048),
        nullable=True
    )

    status_code: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True
    )

    # Original unprocessed log information
    raw_log: Mapped[str | None] = mapped_column(
        Text,
        nullable=True
    )

    # User who submitted this log
    created_by: Mapped[int] = mapped_column(
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    occurred_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )