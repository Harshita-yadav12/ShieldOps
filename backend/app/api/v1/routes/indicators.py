from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import func, or_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.api.dependencies import get_current_user
from app.core.database import get_database
from app.models.indicator import ThreatIndicator
from app.models.user import User
from app.schemas.indicator import (
    IndicatorCreate,
    IndicatorListResponse,
    IndicatorResponse,
    IndicatorUpdate
)
from fastapi import APIRouter, Depends, HTTPException, Query, status

router = APIRouter(
    prefix="/indicators",
    tags=["Threat Indicators"]
)


# Reusable dependencies
DatabaseSession = Annotated[
    Session,
    Depends(get_database)
]

CurrentUser = Annotated[
    User,
    Depends(get_current_user)
]


@router.post(
    "",
    response_model=IndicatorResponse,
    status_code=status.HTTP_201_CREATED
)
def create_indicator(
    indicator_data: IndicatorCreate,
    current_user: CurrentUser,
    database: DatabaseSession
):
    """Add a new threat indicator."""

    # Create the database object
    new_indicator = ThreatIndicator(
        indicator_type=indicator_data.indicator_type,
        value=indicator_data.value.strip(),
        threat_type=indicator_data.threat_type.strip(),
        severity=indicator_data.severity,
        confidence_score=indicator_data.confidence_score,
        source=indicator_data.source.strip(),
        description=indicator_data.description,
        created_by=current_user.id
    )

    database.add(new_indicator)

    try:
        database.commit()
        database.refresh(new_indicator)

    except IntegrityError:
        # Undo the failed database operation
        database.rollback()

        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This threat indicator already exists"
        )

    return new_indicator
@router.get(
    "",
    response_model=IndicatorListResponse
)
def get_indicators(
    current_user: CurrentUser,
    database: DatabaseSession,

    # Optional search and filters
    search: str | None = Query(
        default=None,
        max_length=200
    ),
    indicator_type: str | None = Query(default=None),
    severity: str | None = Query(default=None),
    is_active: bool | None = Query(default=None),

    # Pagination settings
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100)
):
    """View, search and filter threat indicators."""

    # Start by selecting every indicator
    statement = select(ThreatIndicator)

    # Search inside the indicator value, threat type and source
    if search:
        search_text = f"%{search.strip()}%"

        statement = statement.where(
            or_(
                ThreatIndicator.value.ilike(search_text),
                ThreatIndicator.threat_type.ilike(search_text),
                ThreatIndicator.source.ilike(search_text)
            )
        )

    # Apply optional filters
    if indicator_type:
        statement = statement.where(
            ThreatIndicator.indicator_type == indicator_type
        )

    if severity:
        statement = statement.where(
            ThreatIndicator.severity == severity
        )

    if is_active is not None:
        statement = statement.where(
            ThreatIndicator.is_active == is_active
        )

    # Count all matching indicators before pagination
    count_statement = select(func.count()).select_from(
        statement.subquery()
    )
    total = database.scalar(count_statement) or 0

    # Calculate how many records to skip
    offset = (page - 1) * page_size

    # Show newest indicators first
    statement = (
        statement
        .order_by(ThreatIndicator.created_at.desc())
        .offset(offset)
        .limit(page_size)
    )

    indicators = database.scalars(statement).all()

    return {
        "total": total,
        "page": page,
        "page_size": page_size,
        "items": indicators
    }
@router.get(
    "/{indicator_id}",
    response_model=IndicatorResponse
)
def get_indicator_by_id(
    indicator_id: int,
    current_user: CurrentUser,
    database: DatabaseSession
):
    """Return one threat indicator using its ID."""

    # Find the indicator in PostgreSQL
    indicator = database.get(
        ThreatIndicator,
        indicator_id
    )

    # Handle an ID that does not exist
    if indicator is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Threat indicator not found"
        )

    return indicator
@router.patch(
    "/{indicator_id}",
    response_model=IndicatorResponse
)
def update_indicator(
    indicator_id: int,
    indicator_data: IndicatorUpdate,
    current_user: CurrentUser,
    database: DatabaseSession
):
    """Update an existing threat indicator."""

    # Find the indicator
    indicator = database.get(
        ThreatIndicator,
        indicator_id
    )

    if indicator is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Threat indicator not found"
        )

    # Only the user who created it can update it
    if indicator.created_by != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You cannot update this indicator"
        )

    # Get only the fields supplied in the request
    update_data = indicator_data.model_dump(
        exclude_unset=True
    )

    if not update_data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Provide at least one field to update"
        )

    # Remove unwanted spaces from text fields
    for field in [
        "value",
        "threat_type",
        "source",
        "description"
    ]:
        if field in update_data and update_data[field] is not None:
            update_data[field] = update_data[field].strip()

    # Apply the changes
    for field, value in update_data.items():
        setattr(indicator, field, value)

    try:
        database.commit()
        database.refresh(indicator)

    except IntegrityError:
        database.rollback()

        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An indicator with this type and value already exists"
        )

    return indicator
@router.delete(
    "/{indicator_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def deactivate_indicator(
    indicator_id: int,
    current_user: CurrentUser,
    database: DatabaseSession
):
    """Deactivate an indicator without permanently deleting it."""

    # Find the indicator
    indicator = database.get(
        ThreatIndicator,
        indicator_id
    )

    # Check whether the indicator exists
    if indicator is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Threat indicator not found"
        )

    # Only its creator can deactivate it
    if indicator.created_by != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You cannot deactivate this indicator"
        )

    # Prevent deactivating it again
    if not indicator.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Threat indicator is already inactive"
        )

    # Soft delete the indicator
    indicator.is_active = False
    database.commit()

    return Response(
        status_code=status.HTTP_204_NO_CONTENT
    )