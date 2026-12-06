import pytest
from pydantic import ValidationError

from app.schemas import Question


def test_question_trims_transport_whitespace_without_changing_content():
    parsed = Question(question="  How are beds allocated?\n")
    assert parsed.question == "How are beds allocated?"


@pytest.mark.parametrize("value", ["", " ", "   ", "\t\n", "ab"])
def test_question_rejects_blank_or_too_short_content_after_trimming(value):
    with pytest.raises(ValidationError):
        Question(question=value)


def test_question_keeps_the_documented_maximum_length():
    assert len(Question(question="x" * 500).question) == 500
    with pytest.raises(ValidationError):
        Question(question="x" * 501)


def test_question_rejects_unexpected_fields():
    with pytest.raises(ValidationError):
        Question(question="How are beds allocated?", answer="not accepted")
