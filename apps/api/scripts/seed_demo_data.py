"""Idempotent CLI seed script for GapGuru subjects, topics, and demo account."""
from app.db.database import Base, SessionLocal, engine
from app.db.seed import run_seed


def main() -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        run_seed(db)
        print("Seeded subjects, topics, and demo account (aarav.k@college.edu) successfully.")
    finally:
        db.close()


if __name__ == "__main__":
    main()
