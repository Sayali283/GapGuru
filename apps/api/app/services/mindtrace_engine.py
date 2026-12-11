from app.schemas.gapguru import MindtraceOutcome, TeachbackEvalLevel

ALLOWED_TRANSITIONS: dict[str, set[str]] = {
    "created": {"awaiting_reasoning"},
    "awaiting_reasoning": {"diagnosis_pending"},
    "diagnosis_pending": {"diagnosed"},
    "diagnosed": {"challenge_presented"},
    "challenge_presented": {"awaiting_teachback"},
    "awaiting_teachback": {"teachback_evaluated"},
    "teachback_evaluated": {"transfer_pending"},
    "transfer_pending": {"completed"},
    "completed": set(),
}


def validate_transition(current_state: str, target_state: str) -> None:
    allowed = ALLOWED_TRANSITIONS.get(current_state, set())
    if target_state not in allowed:
        raise ValueError(f"Invalid MINDTRACE state transition: {current_state} -> {target_state}")


def compute_mindtrace_outcome(
    teachback_eval: TeachbackEvalLevel,
    transfer_correct: bool,
) -> MindtraceOutcome:
    """Deterministic outcome calculation per SRS Section 6.4."""
    if teachback_eval == "strong" and transfer_correct:
        return "corrected"
    if (teachback_eval == "partial" and transfer_correct) or (
        teachback_eval == "strong" and not transfer_correct
    ):
        return "developing"
    return "unresolved"
