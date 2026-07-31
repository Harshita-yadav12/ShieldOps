from app.core.database import Base, engine
from app.models import User


# Create all model tables that do not already exist
Base.metadata.create_all(bind=engine)

print("ShieldOps database tables created successfully.")