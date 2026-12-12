import uuid
from unittest.mock import patch

import httpx
import pytest
from pydantic import ValidationError

from app.ai.gemini_adapter import AIProviderError
from app.ai.prompts.mindtrace_prompts import (
    build_challenge_prompt,
    build_diagnosis_prompt,
    build_teachback_prompt,
)
from app.ai.prompts.tutor.tutor_prompts import build_tutor_prompt
from app.main import app
from app.schemas.gapguru import DiagnosisOutput, TeachbackEvaluation


@pytest.mark.parametrize("lang", ["en", "hi", "mr"])
def test_tutor_prompt_supports_languages_and_skill_gaps(lang: str):
    prompt = build_tutor_prompt(
        subject_name="DBMS",
        topic_name="SQL NULL Semantics",
        language=lang,
        history=[{"role": "user", "message": "Previous question"}],
        user_message="Why does col = NULL fail?",
        skill_gaps=[{"topic_name": "SQL NULL Semantics", "proficiency": 35, "gap": 45}],
    )
    assert "PROMPT_VERSION: tutor-v2" in prompt
    assert "SQL NULL Semantics: 35% proficiency (gap 45%)" in prompt
    assert "<student_message>\nWhy does col = NULL fail?\n</student_message>" in prompt


def test_mindtrace_prompts_include_versions_and_languages():
    diag = build_diagnosis_prompt("Python", "Mutable Defaults", "Q?", "A", "Because", "hi")
    chal = build_challenge_prompt("Python", "Mutable Defaults", {"code": "MUT_DEF"}, "mr")
    tb = build_teachback_prompt("Mutable Defaults", {"title": "Counter"}, "My answer", "en")

    assert "PROMPT_VERSION: mindtrace-diagnosis-v1" in diag
    assert "hi" in diag
    assert "PROMPT_VERSION: mindtrace-challenge-v1" in chal
    assert "mr" in chal
    assert "PROMPT_VERSION: mindtrace-teachback-v1" in tb
    assert "en" in tb


def test_ai_schemas_enforce_bounds_and_enums():
    with pytest.raises(ValidationError):
        DiagnosisOutput(
            diagnosis_status="invalid_status",  # type: ignore[arg-type]
            misconception_code="X",
            misconception_title="X",
            student_belief_summary="X",
            evidence_from_response=[],
            conceptual_explanation="X",
            confidence=0.5,
            recommended_strategy="X",
            response_language="en",
        )

    with pytest.raises(ValidationError):
        TeachbackEvaluation(
            evaluation="strong",
            rubric_scores={"conceptual_accuracy": 1.5, "reasoning": 0.8, "application": 0.8},
            strengths=[],
            remaining_confusion=[],
            feedback="Good",
            ready_for_transfer=True,
            response_language="en",
        )


@pytest.mark.asyncio
async def test_tutor_endpoint_preserves_clean_state_on_ai_quota_error():
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        reg = await client.post(
            "/api/v1/auth/register",
            json={
                "name": "AI Error Tester",
                "email": f"ai_{uuid.uuid4().hex[:8]}@college.edu",
                "password": "password123",
                "preferred_language": "hi",
            },
        )
        assert reg.status_code == 200
        headers = {"Authorization": f"Bearer {reg.json()['access_token']}"}

        sess = await client.post(
            "/api/v1/tutor/sessions",
            json={"subject_id": "subj-python", "language": "hi"},
            headers=headers,
        )
        assert sess.status_code == 200
        session_id = sess.json()["session_id"]

        with patch(
            "app.api.v1.router.gemini.generate_text",
            side_effect=AIProviderError("AI_QUOTA_EXHAUSTED", "Quota exhausted"),
        ):
            res = await client.post(
                f"/api/v1/tutor/sessions/{session_id}/messages",
                json={"message": "Explain list aliasing", "language": "hi"},
                headers=headers,
            )

        assert res.status_code == 429
        assert res.json()["error"]["code"] == "AI_QUOTA_EXHAUSTED"

        # Verify no fabricated assistant message was persisted
        sessions = await client.get("/api/v1/tutor/sessions", headers=headers)
        assert sessions.status_code == 200
        matching = [s for s in sessions.json()["sessions"] if s["id"] == session_id]
        assert matching[0]["messages"] == []
