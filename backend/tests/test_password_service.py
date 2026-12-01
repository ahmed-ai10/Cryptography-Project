import pytest

from app.ml.password_strength import FEATURE_COLS, extract_password_features
from app.main import app
from fastapi.testclient import TestClient

client = TestClient(app)


def test_password_feature_extraction_matches_training_feature_order():
    features = extract_password_features("Abc123!Abc")
    assert list(features) == FEATURE_COLS
    assert features["length"] == 10
    assert features["upper"] == 2
    assert features["lower"] == 4
    assert features["digits"] == 3
    assert features["special"] == 1
    assert features["has_sequence"] == 1


def test_password_endpoint_validation_does_not_echo_secret():
    password = "secret-password-should-not-echo"
    response = client.post("/api/ai/analyze-password", json={"password": password, "extra": "field"})
    assert response.status_code == 422
    assert password not in response.text


def test_password_endpoint_reports_missing_model_cleanly():
    response = client.post("/api/ai/analyze-password", json={"password": "Example123!"})
    # The model is created explicitly via `python -m app.ml.train`.
    assert response.status_code == 503
    assert "model" in response.json()["detail"].lower()
