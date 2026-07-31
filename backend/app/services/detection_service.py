from datetime import timedelta

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.indicator import ThreatIndicator
from app.models.security_alert import SecurityAlert
from app.models.security_log import SecurityLog


# Risk score assigned according to indicator severity
RISK_SCORES = {
    "low": 25,
    "medium": 50,
    "high": 75,
    "critical": 95
}

# Brute-force detection settings
BRUTE_FORCE_LIMIT = 5
BRUTE_FORCE_WINDOW_MINUTES = 10


def get_text_value(value) -> str:
    """
    Convert a normal string or Python Enum value into lowercase text.
    """

    if hasattr(value, "value"):
        value = value.value

    return str(value).strip().lower()


def detect_malicious_ip(
    database: Session,
    security_log: SecurityLog
) -> list[SecurityAlert]:
    """Create alerts when the source IP matches active threat indicators."""

    statement = select(ThreatIndicator).where(
        ThreatIndicator.value == security_log.source_ip,
        ThreatIndicator.is_active.is_(True)
    )

    matching_indicators = database.scalars(statement).all()
    created_alerts = []

    for indicator in matching_indicators:
        indicator_type = get_text_value(indicator.indicator_type)

        # Only IP indicators should be compared with source_ip
        if indicator_type not in {
            "ip",
            "ip_address",
            "ipv4",
            "ipv6"
        }:
            continue

        severity = get_text_value(indicator.severity)
        risk_score = RISK_SCORES.get(severity, 50)

        alert = SecurityAlert(
            security_log_id=security_log.id,
            threat_indicator_id=indicator.id,
            title=f"Malicious IP detected: {security_log.source_ip}",
            description=(
                f"The source IP in security log {security_log.id} "
                f"matched a known {indicator.threat_type} indicator."
            ),
            severity=severity,
            risk_score=risk_score,
            detection_reason=(
                f"Source IP {security_log.source_ip} matched "
                f"threat indicator {indicator.id} from "
                f"{indicator.source}."
            ),
            status="open",
            created_by=security_log.created_by
        )

        database.add(alert)
        created_alerts.append(alert)

    return created_alerts


def detect_brute_force(
    database: Session,
    security_log: SecurityLog
) -> list[SecurityAlert]:
    """
    Detect five failed logins from the same IP within ten minutes.
    """

    event_type = get_text_value(security_log.event_type)

    # This rule applies only to failed-login events
    if event_type != "login_failed":
        return []

    window_start = security_log.occurred_at - timedelta(
        minutes=BRUTE_FORCE_WINDOW_MINUTES
    )

    # Count failed logins from this IP during the time window
    statement = select(func.count(SecurityLog.id)).where(
        SecurityLog.source_ip == security_log.source_ip,
        SecurityLog.created_by == security_log.created_by,
        SecurityLog.event_type == "login_failed",
        SecurityLog.occurred_at >= window_start,
        SecurityLog.occurred_at <= security_log.occurred_at
    )

    failed_attempts = database.scalar(statement) or 0

    # Create one alert when the IP reaches exactly five attempts
    if failed_attempts != BRUTE_FORCE_LIMIT:
        return []

    alert = SecurityAlert(
        security_log_id=security_log.id,
        threat_indicator_id=None,
        title=f"Possible brute-force attack: {security_log.source_ip}",
        description=(
            f"{failed_attempts} failed login attempts were detected "
            f"from {security_log.source_ip} within "
            f"{BRUTE_FORCE_WINDOW_MINUTES} minutes."
        ),
        severity="high",
        risk_score=80,
        detection_reason=(
            f"Source IP {security_log.source_ip} reached the "
            f"brute-force threshold of {BRUTE_FORCE_LIMIT} "
            f"failed logins."
        ),
        status="open",
        created_by=security_log.created_by
    )

    database.add(alert)

    return [alert]

# Suspicious text commonly found in web attacks
SUSPICIOUS_PATTERNS = {
    "union select": "Possible SQL injection",
    "' or 1=1": "Possible SQL injection",
    "../": "Possible path-traversal attack",
    "/etc/passwd": "Possible sensitive-file access",
    "<script": "Possible cross-site scripting attack"
}
def detect_suspicious_request(
    database: Session,
    security_log: SecurityLog
) -> list[SecurityAlert]:
    """Detect suspicious attack patterns inside a security log."""

    # Combine the fields that may contain attack text
    text_to_check = " ".join([
        security_log.request_path or "",
        security_log.raw_log or ""
    ]).lower()

    # Check every suspicious pattern
    for pattern, attack_name in SUSPICIOUS_PATTERNS.items():
        if pattern in text_to_check:
            alert = SecurityAlert(
                security_log_id=security_log.id,
                threat_indicator_id=None,
                title=f"{attack_name} detected",
                description=(
                    f"Suspicious pattern '{pattern}' was found "
                    f"in security log {security_log.id}."
                ),
                severity="high",
                risk_score=85,
                detection_reason=(
                    f"The request contained the known suspicious "
                    f"pattern: {pattern}"
                ),
                status="open",
                created_by=security_log.created_by
            )

            database.add(alert)
            return [alert]

    return []

def detect_threats(
    database: Session,
    security_log: SecurityLog
) -> list[SecurityAlert]:
    """Run every detection rule against a newly submitted log."""

    created_alerts = []

    created_alerts.extend(
        detect_malicious_ip(database, security_log)
    )

    created_alerts.extend(
        detect_brute_force(database, security_log)
    )
    created_alerts.extend(
    detect_suspicious_request(database, security_log)
)
    return created_alerts