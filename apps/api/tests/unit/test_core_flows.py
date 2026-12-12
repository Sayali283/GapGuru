import uuid

import httpx
import pytest

from app.db.database import Base, SessionLocal, engine
from app.db.seed import run_seed
from app.main import app
from app.services.mindtrace_engine import compute_mindtrace_outcome, validate_transition


@pytest.fixture(autouse=True)
def setup_db():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        run_seed(db)
    finally:
        db.close()


def test_mindtrace_outcome_and_transitions():
    assert compute_mindtrace_outcome("strong", True) == "corrected"
    assert compute_mindtrace_outcome("partial", True) == "developing"
    assert compute_mindtrace_outcome("strong", False) == "developing"
    assert compute_mindtrace_outcome("partial", False) == "unresolved"
    assert compute_mindtrace_outcome("incorrect", True) == "unresolved"

    validate_transition("created", "awaiting_reasoning")
    validate_transition("transfer_pending", "completed")
    with pytest.raises(ValueError):
        validate_transition("created", "completed")


@pytest.mark.asyncio
async def test_clean_register_assessment_scoring_and_ownership():
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        email = f"student_{uuid.uuid4().hex[:8]}@college.edu"
        reg = await client.post(
            "/api/v1/auth/register",
            json={
                "name": "Test Student",
                "email": email,
                "password": "password123",
                "education_level": "MCA",
                "preferred_language": "en",
            },
        )
        assert reg.status_code == 200
        token = reg.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        # New accounts must start clean with 0 misconceptions and 0 gaps
        map_res = await client.get("/api/v1/mindtrace/map", headers=headers)
        assert map_res.status_code == 200
        assert map_res.json()["nodes"] == []

        gaps_res = await client.get("/api/v1/skills/gaps", headers=headers)
        assert gaps_res.status_code == 200
        assert gaps_res.json()["gaps"] == []

        # Generate assessment and verify correct_index is NOT leaked
        gen = await client.post(
            "/api/v1/assessments/generate",
            json={"subject_id": "subj-python"},
            headers=headers,
        )
        assert gen.status_code == 200
        body = gen.json()
        assessment_id = body["assessment_id"]
        for q in body["questions"]:
            assert "correct_index" not in q

        # Submit answers (q-py-1:1, q-py-2:1, q-py-3:1 => 100%)
        sub = await client.post(
            f"/api/v1/assessments/{assessment_id}/submit",
            json={"answers": {"q-py-1": 1, "q-py-2": 1, "q-py-3": 1}},
            headers=headers,
        )
        assert sub.status_code == 200
        assert sub.json()["score"] == 100

        # Another user cannot access this assessment
        reg2 = await client.post(
            "/api/v1/auth/register",
            json={
                "name": "Other User",
                "email": f"other_{uuid.uuid4().hex[:8]}@college.edu",
                "password": "password123",
            },
        )
        headers2 = {"Authorization": f"Bearer {reg2.json()['access_token']}"}
        forbidden = await client.get(f"/api/v1/assessments/{assessment_id}", headers=headers2)
        assert forbidden.status_code == 404
