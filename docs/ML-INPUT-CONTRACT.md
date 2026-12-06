# Triage service input contract

The FastAPI schema validates the feature payload before inference. The ranges below are software input constraints, not medical reference ranges or care recommendations.

| Field | Type | Inclusive range |
|---|---|---:|
| age | Integer | 18–89 |
| heartRate | Number | 25–250 |
| systolicBP | Number | 50–250 |
| respiratoryRate | Number | 5–60 |
| temperature | Number | 30–43 |
| oxygenSaturation | Number | 50–100 |

The Features model rejects additional keys and non-finite numeric measurements. The separate Question model accepts a question from 3 through 500 characters, trims surrounding whitespace before applying the length check, rejects whitespace-only input, and rejects additional keys. Normalization preserves the remaining Unicode text and punctuation so retrieval receives the user's original wording.

## Interpretation boundaries

- A predicted priority and class scores are model outputs, not diagnoses or guarantees.
- Feature sensitivity values are median-replacement probes; they are not causal explanations or SHAP values.
- A retrieval answer is limited by the content and metadata of the indexed documents.
- The service keeps human operational judgment in the workflow; a model response must not independently assign a doctor, reserve a bed, or discharge a patient.

## Change checklist

When changing the schema, update boundary tests for every field, preserve rejection of extra keys and NaN/Infinity, and verify both authenticated API behavior and the model's reproducibility checks. Run `python -m pytest tests/test_feature_schema_contract.py tests/test_question_contract.py tests/test_question_unicode_contract.py tests/test_service_auth_contract.py -q` from `ml-service` for the focused schema and service-contract cases. Record whether validation was run locally or by CI; do not describe unexecuted checks as passed.
