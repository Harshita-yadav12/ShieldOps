from fastapi import APIRouter, File, HTTPException, Query, UploadFile, status
from sqlalchemy import func, or_, select
from app.api.dependencies import CurrentUser, DatabaseSession
from app.models.security_log import SecurityLog
from app.schemas.security_log import (
    SecurityLogBulkUploadResponse,
    SecurityLogCreate,
    SecurityLogListResponse,
    SecurityLogResponse
)
from app.services.detection_service import detect_threats
import csv
import io
import json
from pydantic import ValidationError
router = APIRouter(
    prefix="/logs",
    tags=["Security Logs"]
)


@router.post(
    "",
    response_model=SecurityLogResponse,
    status_code=status.HTTP_201_CREATED
)
def create_security_log(
    log_data: SecurityLogCreate,
    current_user: CurrentUser,
    database: DatabaseSession
):
    """Save a security log and analyse it for known threats."""

    security_log = SecurityLog(
        **log_data.model_dump(),
        created_by=current_user.id
    )

    database.add(security_log)

    # Generate the log ID without permanently saving it yet
    database.flush()

    # Compare the new log with active threat indicators
    detect_threats(
        database=database,
        security_log=security_log
    )

    # Save the log and any generated alerts together
    database.commit()
    database.refresh(security_log)

    return security_log


@router.get(
    "",
    response_model=SecurityLogListResponse
)
def get_security_logs(
    current_user: CurrentUser,
    database: DatabaseSession,

    search: str | None = Query(default=None, max_length=200),
    event_type: str | None = Query(default=None),
    action: str | None = Query(default=None),
    source_ip: str | None = Query(default=None),

    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100)
):
    """View, search and filter the current user's security logs."""

    # Users can only view logs submitted by them
    statement = select(SecurityLog).where(
        SecurityLog.created_by == current_user.id
    )

    # Search in IP address, event type, username and raw log
    if search:
        search_text = f"%{search.strip()}%"

        statement = statement.where(
            or_(
                SecurityLog.source_ip.ilike(search_text),
                SecurityLog.event_type.ilike(search_text),
                SecurityLog.username.ilike(search_text),
                SecurityLog.raw_log.ilike(search_text)
            )
        )

    if event_type:
        statement = statement.where(
            SecurityLog.event_type == event_type
        )

    if action:
        statement = statement.where(
            SecurityLog.action == action
        )

    if source_ip:
        statement = statement.where(
            SecurityLog.source_ip == source_ip
        )

    # Count matching logs before pagination
    count_statement = select(func.count()).select_from(
        statement.subquery()
    )
    total = database.scalar(count_statement) or 0

    offset = (page - 1) * page_size

    statement = (
        statement
        .order_by(SecurityLog.occurred_at.desc())
        .offset(offset)
        .limit(page_size)
    )

    logs = database.scalars(statement).all()

    return {
        "total": total,
        "page": page,
        "page_size": page_size,
        "items": logs
    }
@router.post(
    "/bulk-upload",
    response_model=SecurityLogBulkUploadResponse,
    status_code=status.HTTP_201_CREATED
)
async def bulk_upload_security_logs(
    current_user: CurrentUser,
    database: DatabaseSession,
    file: UploadFile = File(...)
):
    """Upload multiple security logs using a CSV or JSON file."""

    filename = file.filename or "uploaded_file"
    extension = filename.lower().split(".")[-1]

    if extension not in {"csv", "json"}:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only CSV and JSON files are supported"
        )

    try:
        content = (await file.read()).decode("utf-8-sig")

        if extension == "csv":
            rows = list(csv.DictReader(io.StringIO(content)))
        else:
            json_data = json.loads(content)

            # Accept either a JSON list or {"logs": [...]}
            rows = (
                json_data.get("logs", [])
                if isinstance(json_data, dict)
                else json_data
            )

        if not isinstance(rows, list) or not rows:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="The uploaded file contains no security logs"
            )

        created_logs = 0
        created_alerts = 0

        for row_number, row in enumerate(rows, start=1):
            try:
                # Convert CSV empty values into None
                cleaned_row = {
                    key: value if value != "" else None
                    for key, value in row.items()
                }

                validated_log = SecurityLogCreate(**cleaned_row)

            except (ValidationError, AttributeError) as error:
                raise HTTPException(
                    status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                    detail=f"Invalid data in row {row_number}: {error}"
                )

            security_log = SecurityLog(
                **validated_log.model_dump(),
                created_by=current_user.id
            )

            database.add(security_log)
            database.flush()

            alerts = detect_threats(
                database=database,
                security_log=security_log
            )

            created_logs += 1
            created_alerts += len(alerts)

        database.commit()

        return {
            "filename": filename,
            "total_rows": len(rows),
            "created_logs": created_logs,
            "created_alerts": created_alerts
        }

    except HTTPException:
        database.rollback()
        raise

    except (UnicodeDecodeError, json.JSONDecodeError) as error:
        database.rollback()

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Could not read the uploaded file: {error}"
        )
