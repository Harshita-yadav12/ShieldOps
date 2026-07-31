from sqlalchemy import create_engine, text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import DeclarativeBase, sessionmaker
from collections.abc import Generator
from app.core.config import settings


# Create the connection between ShieldOps and PostgreSQL
engine = create_engine(
    settings.DATABASE_URL,
    pool_pre_ping=True
)


# Creates individual database sessions
SessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
    autocommit=False
)


# All future database models will inherit from this class
class Base(DeclarativeBase):
    pass


def is_database_connected() -> bool:
    """Check whether PostgreSQL is responding."""

    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return True

    except SQLAlchemyError:
        return False
    from collections.abc import Generator

from sqlalchemy.orm import Session


def get_database() -> Generator[Session, None, None]:
    """Provide a database session to an API request."""

    database = SessionLocal()

    try:
        yield database
    finally:
        database.close()