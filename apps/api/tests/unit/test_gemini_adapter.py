from types import SimpleNamespace
from unittest.mock import MagicMock, patch

import pytest

from app.ai.gemini_adapter import AIProviderError, GeminiAdapter
from app.schemas.gapguru import DiagnosisOutput


def _make_adapter(api_key: str = "test-key", model: str = "gemini-2.5-flash", timeout: int = 15):
    adapter = GeminiAdapter()
    adapter.api_key = api_key
    adapter.model = model
    adapter.timeout = timeout
    adapter.max_retries = 2
    return adapter


def test_unconfigured_adapter_raises_error():
    adapter = _make_adapter(api_key="", model="")
    with pytest.raises(AIProviderError) as exc_info:
        adapter.generate_text("hello")
    assert exc_info.value.code == "AI_PROVIDER_UNCONFIGURED"


def test_timeout_retries_then_raises_unavailable():
    adapter = _make_adapter(timeout=12)
    mock_client = MagicMock()
    mock_client.models.generate_content.side_effect = TimeoutError("Request timed out")

    with (
        patch("google.genai.Client", return_value=mock_client) as client_cls,
        patch("app.ai.gemini_adapter.time.sleep"),
        pytest.raises(AIProviderError) as exc_info,
    ):
        adapter.generate_text("Explain 3NF")

    assert exc_info.value.code == "AI_PROVIDER_UNAVAILABLE"
    assert mock_client.models.generate_content.call_count == 3  # 1 initial + 2 retries
    _, kwargs = client_cls.call_args
    assert kwargs["http_options"].timeout == 12000


def test_quota_exhaustion_fails_fast_without_retry():
    adapter = _make_adapter()
    mock_client = MagicMock()
    mock_client.models.generate_content.side_effect = RuntimeError("429 RESOURCE_EXHAUSTED: quota")

    with (
        patch("google.genai.Client", return_value=mock_client),
        pytest.raises(AIProviderError) as exc_info,
    ):
        adapter.generate_structured("Diagnose", DiagnosisOutput)

    assert exc_info.value.code == "AI_QUOTA_EXHAUSTED"
    assert mock_client.models.generate_content.call_count == 1


def test_malformed_json_retries_and_raises_unavailable():
    adapter = _make_adapter()
    mock_client = MagicMock()
    mock_client.models.generate_content.return_value = SimpleNamespace(text="{not valid json")

    with (
        patch("google.genai.Client", return_value=mock_client),
        patch("app.ai.gemini_adapter.time.sleep"),
        pytest.raises(AIProviderError) as exc_info,
    ):
        adapter.generate_structured("Diagnose", DiagnosisOutput)

    assert exc_info.value.code == "AI_PROVIDER_UNAVAILABLE"
    assert mock_client.models.generate_content.call_count == 3


def test_generate_structured_validates_pydantic_schema():
    adapter = _make_adapter()
    payload = """{
      "diagnosis_status": "likely_misconception",
      "misconception_code": "SQL_NULL_EQ",
      "misconception_title": "Treating NULL as a comparable value",
      "student_belief_summary": "Student assumes NULL = NULL evaluates to true.",
      "evidence_from_response": ["wrote col = NULL"],
      "conceptual_explanation": "NULL represents unknown state in three-valued SQL logic.",
      "confidence": 0.91,
      "recommended_strategy": "Show a 3-row truth table counterexample.",
      "response_language": "en"
    }"""
    mock_client = MagicMock()
    mock_client.models.generate_content.return_value = SimpleNamespace(text=payload)

    with patch("google.genai.Client", return_value=mock_client):
        result = adapter.generate_structured("Diagnose", DiagnosisOutput)

    assert isinstance(result, DiagnosisOutput)
    assert result.misconception_code == "SQL_NULL_EQ"
    assert result.confidence == 0.91
