from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """ShieldOps application settings."""

    APP_NAME: str = "ShieldOps"
    APP_VERSION: str = "1.0.0"
    API_V1_PREFIX: str = "/api/v1"
    DEBUG: bool = True
    SECRET_KEY: str
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    # PostgreSQL connection address
    DATABASE_URL: str = "postgresql+psycopg:///shieldops_db"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8"
    )


settings = Settings()