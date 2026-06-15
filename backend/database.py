from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# 1. Define the database URL. SQLite will create a file named "orders.db"
SQLALCHEMY_DATABASE_URL = "sqlite:///./orders.db"

# 2. Create the SQLAlchemy "engine" (the core connection to the database)
# The "check_same_thread" argument is specifically needed for SQLite in FastAPI
engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)

# 3. Create a SessionLocal class. Each instance of this class will be a database session.
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# 4. Create a Base class. All our database models (tables) will inherit from this.
Base = declarative_base()

# 5. A helper function we will use later to get a database session for each API request
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
