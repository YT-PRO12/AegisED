import pytest
from fastapi.testclient import TestClient

from app.main import app

FEATURES = {
    "age": 42,
    "heartRate": 110,
    "systolicBP": 105,
    "respiratoryRate": 25,
    "temperature": 37.8,
    "oxygenSaturation": 92,
}


def test_production_rejects_protected_requests_when_service_token_is_unset(monkeypatch):
    monkeypatch.setenv("NODE_ENV", "production")
    monkeypatch.delenv("ML_SERVICE_TOKEN", raising=False)

    with TestClient(app) as client:
        response = client.post("/predict", json=FEATURES)

    assert response.status_code == 503
    assert response.json()["detail"] == "Service token missing"


def test_invalid_service_token_cannot_access_protected_routes(monkeypatch):
    monkeypatch.setenv("ML_SERVICE_TOKEN", "configured-test-service-token")

    with TestClient(app) as client:
        headers = {"X-Service-Token": "incorrect-test-token"}
        responses = [
            client.post("/predict", json=FEATURES, headers=headers),
            client.get("/model", headers=headers),
            client.post(
                "/knowledge",
                json={"question": "How is a bed assigned?"},
                headers=headers,
            ),
        ]
        health = client.get("/health")

    assert [response.status_code for response in responses] == [401, 401, 401]
    assert all(response.json()["detail"] == "Invalid service token" for response in responses)
    assert health.status_code == 200
