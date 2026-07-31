from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.api.dependencies import get_current_user
from app.core.database import get_database
from app.models.user import User
from app.schemas.user import (
    UserCreate,
    UserResponse
)
from pydantic import BaseModel
from app.core.security import (
    create_access_token,
    hash_password,
    verify_password
)
from app.schemas.auth import (
    LoginRequest,
    TokenResponse
)

from pydantic import BaseModel


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)

# Give FastAPI a reusable database dependency
DatabaseSession = Annotated[Session, Depends(get_database)]

# Reusable dependency representing the logged-in user
CurrentUser = Annotated[User, Depends(get_current_user)]
class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str
class ProfileUpdateRequest(BaseModel):
    full_name: str

@router.post(
    "/signup",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED
)
def signup(
    user_data: UserCreate,
    database: DatabaseSession
):
    """Register a new ShieldOps user."""

    # Store emails in a consistent format
    normalized_email = user_data.email.lower()

    # Check whether the email is already registered
    existing_user = database.scalar(
        select(User).where(User.email == normalized_email)
    )

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists"
        )

    # Create the user with a protected password
    new_user = User(
        full_name=user_data.full_name.strip(),
        email=normalized_email,
        password_hash=hash_password(user_data.password)
    )

    database.add(new_user)
    database.commit()
    database.refresh(new_user)

    return new_user
@router.post(
    "/login",
    response_model=TokenResponse
)
def login(
    login_data: LoginRequest,
    database: DatabaseSession
):
    """Log in a ShieldOps user."""

    normalized_email = login_data.email.lower()

    # Find the user using their email
    user = database.scalar(
        select(User).where(User.email == normalized_email)
    )

    # Check the email and password
    if not user or not verify_password(
        login_data.password,
        user.password_hash
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account is inactive"
        )

    # Create a JWT token for the user
    token = create_access_token(user.id)

    return {
        "access_token": token,
        "token_type": "bearer"
    }
@router.get(
    "/me",
    response_model=UserResponse
)
def get_my_profile(current_user: CurrentUser):
    """Return the currently logged-in user's details."""

    return current_user
@router.patch(
    "/profile",
    response_model=UserResponse
)
def update_profile(
    profile_data: ProfileUpdateRequest,
    current_user: CurrentUser,
    database: DatabaseSession
):
    """
    Update logged-in user's profile.
    """

    current_user.full_name = profile_data.full_name.strip()

    database.commit()
    database.refresh(current_user)

    return current_user
@router.patch(
    "/change-password"
)
def change_password(
    password_data: ChangePasswordRequest,
    current_user: CurrentUser,
    database: DatabaseSession
):
    """
    Change current user's password.
    """


    # Verify old password
    if not verify_password(
        password_data.current_password,
        current_user.password_hash
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect"
        )


    # Hash new password
    current_user.password_hash = hash_password(
        password_data.new_password
    )


    database.commit()


    return {
        "message": "Password changed successfully"
    }