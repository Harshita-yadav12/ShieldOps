from datetime import datetime, timedelta, timezone

import jwt
from pwdlib import PasswordHash

from app.core.config import settings

password_hasher = PasswordHash.recommended()


def hash_password(password: str) -> str:
    return password_hasher.hash(password)


def verify_password(password: str, password_hash: str) -> bool:
    return password_hasher.verify(password, password_hash)


def create_access_token(user_id: int) -> str:
    expiry_time = datetime.now(timezone.utc) + timedelta(
        minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
    )

    token_data = {
        "sub": str(user_id),
        "exp": expiry_time,
    }

    return jwt.encode(
        token_data,
        settings.SECRET_KEY,
        algorithm="HS256",
    )


def decode_access_token(token: str) -> int | None:
    try:
        print("=" * 60)
        print("TOKEN RECEIVED:", token)
        print("SECRET KEY:", settings.SECRET_KEY)

        token_data = jwt.decode(
            token,
            settings.SECRET_KEY,
            algorithms=["HS256"],
        )

        print("TOKEN DATA:", token_data)

        user_id = token_data.get("sub")

        if user_id is None:
            print("No 'sub' found in token")
            return None

        return int(user_id)

    except Exception as e:
        print("JWT ERROR:", e)
        return None