from pydantic import BaseModel, EmailStr


class LoginRequest(BaseModel):
    """Information required for login."""

    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    """JWT token returned after successful login."""

    access_token: str
    token_type: str