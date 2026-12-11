import json
import time
from typing import Type, TypeVar
from pydantic import BaseModel
from app.core.config import settings

T = TypeVar("T", bound=BaseModel)


class AIProviderError(Exception):
    def __init__(self, code: str, message: str):
        super().__init__(message)
        self.code = code
        self.message = message


class GeminiAdapter:
    """Backend-only Gemini adapter enforcing env-configured model, timeouts, retries, and Pydantic validation."""

    def __init__(self) -> None:
        self.api_key = settings.gemini_api_key
        self.model = settings.gemini_model
        self.timeout = settings.ai_request_timeout_seconds
        self.max_retries = min(2, max(0, settings.ai_max_retries))

    def _get_client(self):
        if not self.api_key or not self.model:
            raise AIProviderError(
                "AI_PROVIDER_UNCONFIGURED",
                "GEMINI_API_KEY and GEMINI_MODEL must be configured on the backend.",
            )
        from google import genai
        return genai.Client(api_key=self.api_key)

    def generate_structured(self, prompt: str, schema: Type[T]) -> T:
        client = self._get_client()
        last_err: Exception | None = None

        for attempt in range(self.max_retries + 1):
            try:
                response = client.models.generate_content(
                    model=self.model,
                    contents=prompt,
                    config={
                        "response_mime_type": "application/json",
                        "response_schema": schema,
                    },
                )
                raw = json.loads(response.text)
                return schema.model_validate(raw)
            except Exception as exc:
                last_err = exc
                err_str = str(exc).lower()
                if "quota" in err_str or "429" in err_str:
                    raise AIProviderError(
                        "AI_QUOTA_EXHAUSTED",
                        "AI quota temporarily exhausted. Please try again shortly.",
                    ) from exc
                if attempt < self.max_retries:
                    time.sleep(0.5 * (attempt + 1))

        raise AIProviderError(
            "AI_PROVIDER_UNAVAILABLE",
            f"The AI service is temporarily unavailable. ({last_err})",
        )

    def generate_text(self, prompt: str) -> str:
        client = self._get_client()
        last_err: Exception | None = None

        for attempt in range(self.max_retries + 1):
            try:
                response = client.models.generate_content(
                    model=self.model,
                    contents=prompt,
                )
                text = (response.text or "").strip()
                if not text:
                    raise ValueError("Empty response from Gemini")
                return text
            except Exception as exc:
                last_err = exc
                err_str = str(exc).lower()
                if "quota" in err_str or "429" in err_str:
                    raise AIProviderError(
                        "AI_QUOTA_EXHAUSTED",
                        "AI quota temporarily exhausted. Please try again shortly.",
                    ) from exc
                if attempt < self.max_retries:
                    time.sleep(0.5 * (attempt + 1))

        raise AIProviderError(
            "AI_PROVIDER_UNAVAILABLE",
            f"The AI service is temporarily unavailable. ({last_err})",
        )
