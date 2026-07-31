from typing import Annotated

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.database import get_database
from app.core.security import decode_access_token
from app.models.user import User


# Reads the Bearer token from the request
bearer_scheme = HTTPBearer()

DatabaseSession = Annotated[Session, Depends(get_database)]
BearerToken = Annotated[
    HTTPAuthorizationCredentials,
    Depends(bearer_scheme)
]


def get_current_user(
    credentials: BearerToken,
    database: DatabaseSession
) -> User:
    """Return the user represented by the JWT token."""

    # Verify the token and extract the user ID
    user_id = decode_access_token(credentials.credentials)

    if user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token"
        )

    # Find the user in PostgreSQL
    user = database.get(User, user_id)

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found"
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account is inactive"
        )

    return user
CurrentUser = Annotated[
    User,
    Depends(get_current_user)
]