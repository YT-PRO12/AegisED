from app.schemas import Question


def test_question_normalization_preserves_unicode_and_meaningful_punctuation():
    original = "  ¿Cómo asigno una cama? 🏥  "

    parsed = Question(question=original)

    assert parsed.question == "¿Cómo asigno una cama? 🏥"
