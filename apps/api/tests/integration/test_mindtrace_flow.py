import uuid
from unittest.mock import patch

import httpx
import pytest

from app.core.errors import AppError
from app.core.rate_limit import SlidingWindowRateLimiter, ai_rate_limiter
from app.db.database import Base, SessionLocal, engine
from app.db.seed import run_seed
from app.main import app
from app.schemas.gapguru import ChallengeOutput, DiagnosisOutput, TeachbackEvaluation


@pytest.fixture(autouse=True)
def setup_db_and_rate_limiter():
    Base.metadata.create_all(bind=engine)
    ai_rate_limiter.reset()
    db = SessionLocal()
    try:
        run_seed(db)
    finally:
        db.close()


def test_sliding_window_rate_limiter_blocks_excess_requests():
    limiter = SlidingWindowRateLimiter(max_requests=2, window_seconds=60)
    limiter.check("user-1")
    limiter.check("user-1")
    with pytest.raises(AppError) as exc_info:
        limiter.check("user-1")
    assert exc_info.value.code == "RATE_LIMIT_EXCEEDED"
    assert exc_info.value.status_code == 429
    # Other users are isolated
    limiter.check("user-2")


@pytest.mark.asyncio
async def test_full_mindtrace_api_flow_idempotency_and_ownership():
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        reg1 = await client.post(
            "/api/v1/auth/register",
            json={
                "name": "MINDTRACE Student",
                "email": f"mt_{uuid.uuid4().hex[:8]}@college.edu",
                "password": "password123",
                "preferred_language": "en",
            },
        )
        assert reg1.status_code == 200
        headers = {"Authorization": f"Bearer {reg1.json()['access_token']}"}

        reg2 = await client.post(
            "/api/v1/auth/register",
            json={
                "name": "Other Student",
                "email": f"other_{uuid.uuid4().hex[:8]}@college.edu",
                "password": "password123",
            },
        )
        other_headers = {"Authorization": f"Bearer {reg2.json()['access_token']}"}

        # 1. Start MINDTRACE session
        start = await client.post(
            "/api/v1/mindtrace/sessions",
            json={"topic_id": "topic-py-mutable", "language": "en"},
            headers=headers,
        )
        assert start.status_code == 200
        session_id = start.json()["session_id"]
        assert start.json()["state"] == "awaiting_reasoning"

        # Ownership check: another user cannot read this session
        assert (
            await client.get(f"/api/v1/mindtrace/sessions/{session_id}", headers=other_headers)
        ).status_code == 404

        # Invalid transition check: cannot jump straight to teachback
        invalid = await client.post(
            f"/api/v1/mindtrace/sessions/{session_id}/teachback",
            json={"explanation": "premature", "language": "en"},
            headers=headers,
        )
        assert invalid.status_code == 409

        # 2. Submit reasoning -> diagnosed (and verify idempotent retry)
        diag_out = DiagnosisOutput(
            diagnosis_status="likely_misconception",
            misconception_code="PY_MUTABLE_DEFAULT",
            misconception_title="Mutable default evaluated per call",
            student_belief_summary="Believes default list resets on each call.",
            evidence_from_response=["fresh list every time"],
            conceptual_explanation="Default arguments are evaluated once at def time.",
            confidence=0.92,
            recommended_strategy="Show two calls sharing list identity.",
            response_language="en",
        )
        with patch("app.api.v1.router.gemini.generate_structured", return_value=diag_out) as mock_gen:
            r1 = await client.post(
                f"/api/v1/mindtrace/sessions/{session_id}/reasoning",
                json={"selected_option_index": 0, "reasoning": "It makes a fresh list every time", "language": "en"},
                headers=headers,
            )
            r2 = await client.post(
                f"/api/v1/mindtrace/sessions/{session_id}/reasoning",
                json={"selected_option_index": 0, "reasoning": "It makes a fresh list every time", "language": "en"},
                headers=headers,
            )
        assert r1.status_code == 200
        assert r1.json()["state"] == "diagnosed"
        assert r2.status_code == 200
        assert mock_gen.call_count == 1  # Idempotent retry did not re-call Gemini

        # 3. Challenge -> awaiting_teachback (and idempotent retry)
        chal_out = ChallengeOutput(
            challenge_type="Counterexample",
            title="Inspect id(lst)",
            content="Run f(); f() and print id(lst).",
            prompt_hint="What happens to id(lst)?",
            response_language="en",
        )
        with patch("app.api.v1.router.gemini.generate_structured", return_value=chal_out) as mock_chal:
            c1 = await client.post(f"/api/v1/mindtrace/sessions/{session_id}/challenge", headers=headers)
            c2 = await client.post(f"/api/v1/mindtrace/sessions/{session_id}/challenge", headers=headers)
        assert c1.status_code == 200
        assert c1.json()["state"] == "awaiting_teachback"
        assert c2.status_code == 200
        assert mock_chal.call_count == 1

        # 4. Teach-back -> transfer_pending (verify transfer_question hides correct_index)
        tb_out = TeachbackEvaluation(
            evaluation="strong",
            rubric_scores={"conceptual_accuracy": 0.9, "reasoning": 0.9, "application": 0.85},
            strengths=["Correctly identified def-time evaluation"],
            remaining_confusion=[],
            feedback="Great explanation!",
            ready_for_transfer=True,
            response_language="en",
        )
        with patch("app.api.v1.router.gemini.generate_structured", return_value=tb_out):
            tb = await client.post(
                f"/api/v1/mindtrace/sessions/{session_id}/teachback",
                json={"explanation": "Default args are bound once at function definition time.", "language": "en"},
                headers=headers,
            )
        assert tb.status_code == 200
        assert tb.json()["state"] == "transfer_pending"
        assert "correct_index" not in tb.json()["transfer_question"]

        # 5. Transfer -> completed (topic-py-mutable transfer correct_index is 1)
        tr = await client.post(
            f"/api/v1/mindtrace/sessions/{session_id}/transfer",
            json={"selected_option_index": 1},
            headers=headers,
        )
        assert tr.status_code == 200
        assert tr.json()["state"] == "completed"
        assert tr.json()["transfer_correct"] is True
        assert tr.json()["outcome"] == "corrected"

        # 6. Verify Map reflects updated misconception status
        map_res = await client.get("/api/v1/mindtrace/map", headers=headers)
        assert map_res.status_code == 200
        nodes = map_res.json()["nodes"]
        assert any(
            n["code"] == "PY_MUTABLE_DEFAULT"
            and n["topicName"] == "Mutable Default Arguments"
            and n["status"] == "corrected"
            for n in nodes
        )
