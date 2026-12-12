from typing import Literal

from pydantic import BaseModel, Field

SupportedLanguage = Literal["en", "hi", "mr"]
DiagnosisStatus = Literal["likely_misconception", "needs_clarification", "no_clear_misconception"]
TeachbackEvalLevel = Literal["strong", "partial", "incorrect", "insufficient"]
MindtraceOutcome = Literal["corrected", "developing", "unresolved"]


class RegisterRequest(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: str = Field(min_length=3, max_length=255)
    password: str = Field(min_length=4, max_length=128)
    education_level: str = Field(default="Undergraduate", max_length=160)
    preferred_language: SupportedLanguage = "en"


class LoginRequest(BaseModel):
    email: str
    password: str


class ProfileUpdateRequest(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=120)
    education_level: str | None = Field(default=None, max_length=160)
    preferred_language: SupportedLanguage | None = None


class AssessmentGenerateRequest(BaseModel):
    subject_id: str


class AssessmentSubmitRequest(BaseModel):
    answers: dict[str, int]


class TutorSessionCreateRequest(BaseModel):
    subject_id: str
    topic_id: str | None = None
    language: SupportedLanguage = "en"


class TutorMessageCreateRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2500)
    language: SupportedLanguage | None = None


class MindtraceStartRequest(BaseModel):
    topic_id: str
    language: SupportedLanguage = "en"


class DiagnosisOutput(BaseModel):
    diagnosis_status: DiagnosisStatus
    misconception_code: str
    misconception_title: str
    student_belief_summary: str
    evidence_from_response: list[str]
    conceptual_explanation: str
    confidence: float = Field(ge=0.0, le=1.0)
    recommended_strategy: str
    response_language: SupportedLanguage


class ChallengeOutput(BaseModel):
    challenge_type: Literal["Counterexample", "Analogy", "Guided Question"]
    title: str
    content: str
    prompt_hint: str
    response_language: SupportedLanguage


class RubricScores(BaseModel):
    conceptual_accuracy: float = Field(ge=0.0, le=1.0)
    reasoning: float = Field(ge=0.0, le=1.0)
    application: float = Field(ge=0.0, le=1.0)


class TeachbackEvaluation(BaseModel):
    evaluation: TeachbackEvalLevel
    rubric_scores: RubricScores
    strengths: list[str]
    remaining_confusion: list[str]
    feedback: str
    ready_for_transfer: bool
    response_language: SupportedLanguage


class ReasoningRequest(BaseModel):
    selected_option_index: int = Field(ge=0, le=3)
    reasoning: str = Field(min_length=1, max_length=2000)
    language: SupportedLanguage = "en"


class TeachbackRequest(BaseModel):
    explanation: str = Field(min_length=1, max_length=3000)
    language: SupportedLanguage = "en"


class TransferRequest(BaseModel):
    selected_option_index: int = Field(ge=0, le=3)
