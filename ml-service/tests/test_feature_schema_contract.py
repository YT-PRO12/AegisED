import pytest
from pydantic import ValidationError

from app.schemas import Features, Question


BASE = {
    "age": 42,
    "heartRate": 110,
    "systolicBP": 105,
    "respiratoryRate": 25,
    "temperature": 37.8,
    "oxygenSaturation": 92,
}

BOUNDS = [
    ("age", 18, 89),
    ("heartRate", 25, 250),
    ("systolicBP", 50, 250),
    ("respiratoryRate", 5, 60),
    ("temperature", 30, 43),
    ("oxygenSaturation", 50, 100),
]


@pytest.mark.parametrize(("field", "minimum", "maximum"), BOUNDS)
def test_each_feature_accepts_its_inclusive_bounds(field, minimum, maximum):
    assert getattr(Features(**{**BASE, field: minimum}), field) == minimum
    assert getattr(Features(**{**BASE, field: maximum}), field) == maximum


@pytest.mark.parametrize(("field", "minimum", "maximum"), BOUNDS)
def test_each_feature_rejects_values_outside_its_bounds(field, minimum, maximum):
    for value in (minimum - 1, maximum + 1):
        with pytest.raises(ValidationError):
            Features(**{**BASE, field: value})


@pytest.mark.parametrize("value", [float("nan"), float("inf"), float("-inf")])
@pytest.mark.parametrize("field", ["heartRate", "systolicBP", "respiratoryRate", "temperature", "oxygenSaturation"])
def test_non_finite_measurements_are_rejected(field, value):
    with pytest.raises(ValidationError):
        Features(**{**BASE, field: value})


def test_feature_payload_rejects_unrecognized_fields():
    with pytest.raises(ValidationError):
        Features(**{**BASE, "confidence": 0.99})


def test_question_contract_enforces_length_and_extra_field_policy():
    assert Question(question="How is a bed assigned?").question
    for value in ("", "ab", "x" * 501):
        with pytest.raises(ValidationError):
            Question(question=value)
    with pytest.raises(ValidationError):
        Question(question="How is a bed assigned?", answer="unsafe")
