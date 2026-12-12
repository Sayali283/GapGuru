import pytest

from app.services.mindtrace_engine import compute_mindtrace_outcome, validate_transition


def test_outcome_mapping():
    assert compute_mindtrace_outcome("strong", True) == "corrected"
    assert compute_mindtrace_outcome("partial", True) == "developing"
    assert compute_mindtrace_outcome("strong", False) == "developing"
    assert compute_mindtrace_outcome("partial", False) == "unresolved"
    assert compute_mindtrace_outcome("incorrect", True) == "unresolved"


def test_state_transitions():
    validate_transition("created", "awaiting_reasoning")
    validate_transition("transfer_pending", "completed")
    with pytest.raises(ValueError):
        validate_transition("created", "completed")
