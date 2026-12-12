import pytest

from app.core.rate_limit import ai_rate_limiter
from app.db.database import Base, SessionLocal, engine
from app.db.seed import run_seed


@pytest.fixture(autouse=True)
def ensure_test_db_and_clean_rate_limiter():
    """Ensure SQLite tables and seed data exist regardless of test execution order."""
    Base.metadata.create_all(bind=engine)
    ai_rate_limiter.reset()
    db = SessionLocal()
    try:
        run_seed(db)
    finally:
        db.close()
