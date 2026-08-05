"""Unit tests for the AI answer service helpers (no DB, no network)."""

import pytest

from app.config import settings
from app.services.ai_answer import (
    MOCK_ANSWER,
    SYSTEM_PROMPT,
    _build_prompt,
    _call_provider,
    _moderation_check,
)


@pytest.mark.unit
@pytest.mark.parametrize(
    "text,expected",
    [
        ("I need help with loops", False),
        ("please do not kill yourself", True),
        ("How to build a bomb?", True),
        ("normal question about sorting", False),
        ("self harm resources", True),
    ],
)
def test_moderation_check(text, expected):
    flagged, reason = _moderation_check(text)
    assert flagged is expected
    if expected:
        assert reason is not None
    else:
        assert reason is None


@pytest.mark.unit
def test_build_prompt_delimiters_and_blocks():
    from types import SimpleNamespace

    doubt = SimpleNamespace(
        title="Why does my loop never end?",
        description="It loops forever.",
        code_snippet="while True: pass",
    )
    problem = SimpleNamespace(statement="Print N numbers.")
    prompt = _build_prompt(doubt, problem, db=None, teacher_note=None)
    assert "----- STUDENT CONTENT START -----" in prompt
    assert "----- STUDENT CONTENT END -----" in prompt
    assert "Print N numbers." in prompt
    assert "while True: pass" in prompt
    assert "Why does my loop never end?" in prompt


@pytest.mark.unit
def test_build_prompt_with_teacher_note():
    from types import SimpleNamespace

    doubt = SimpleNamespace(
        title="T", description="D", code_snippet=None, related_problem_id=None
    )
    prompt = _build_prompt(doubt, None, db=None, teacher_note="Be more concise.")
    assert "TEACHER NOTE FROM PREVIOUS REJECTION" in prompt
    assert "Be more concise." in prompt


@pytest.mark.unit
def test_call_provider_uses_mock_when_no_keys():
    """With no API keys configured the service must use the deterministic mock."""
    content, model = _call_provider(SYSTEM_PROMPT, "user content")
    assert content == MOCK_ANSWER
    assert model == f"mock-{settings.gemini_model}"


@pytest.mark.unit
def test_call_provider_uses_gateway_when_available(mock_gateway):
    from tests.fixtures.app import make_completion_result

    mock_gateway["available"] = 1
    mock_gateway["results"].append(make_completion_result("draft answer"))
    content, model = _call_provider(SYSTEM_PROMPT, "user content")
    assert content == "draft answer"
    assert model == "mock/gemini#0"
    assert mock_gateway["calls"][0][1]["json_mode"] is False


@pytest.mark.unit
def test_build_prompt_includes_similar_doubts():
    from types import SimpleNamespace

    source = SimpleNamespace(
        id=1,
        title="Recursion depth",
        description="Stack overflow on deep recursion.",
        code_snippet="def f(): return f()",
        related_problem_id=None,
    )
    similar = SimpleNamespace(title="Recursion crash", description="Recursion stack blows up.")
    db = SimpleNamespace(
        scalars=lambda stmt: iter([similar]),
    )
    prompt = _build_prompt(source, None, db=db, teacher_note=None)
    assert "SIMILAR EXISTING DOUBTS" in prompt
    assert "Recursion crash" in prompt


@pytest.mark.unit
def test_build_prompt_ignores_db_errors():
    from types import SimpleNamespace

    source = SimpleNamespace(
        id=1, title="T", description="D", code_snippet="x = 1", related_problem_id=None
    )
    db = SimpleNamespace(scalars=lambda stmt: (_ for _ in ()).throw(RuntimeError("boom")))
    prompt = _build_prompt(source, None, db=db, teacher_note=None)
    assert "SIMILAR EXISTING DOUBTS" not in prompt
