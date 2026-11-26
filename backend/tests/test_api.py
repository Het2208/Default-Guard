"""Unit & integration tests for FastAPI backend, ML inference, and DB persistence."""

import pytest
from fastapi.testclient import TestClient
from backend.app.main import app

client = TestClient(app)

def test_health_check():
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["model_loaded"] is True

def test_model_status():
    response = client.get("/api/v1/model/status")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["feature_count"] == 16
    assert "CreditScore" in data["feature_names"]
    assert "Income" in data["feature_names"]

def test_predict_endpoint_valid():
    payload = {
        "Age": 56,
        "Income": 85994.0,
        "LoanAmount": 50587.0,
        "CreditScore": 520,
        "MonthsEmployed": 80,
        "NumCreditLines": 4,
        "InterestRate": 15.23,
        "LoanTerm": 36,
        "DTIRatio": 0.44,
        "Education": "Bachelor's",
        "EmploymentType": "Full-time",
        "MaritalStatus": "Divorced",
        "HasMortgage": "Yes",
        "HasDependents": "Yes",
        "LoanPurpose": "Other",
        "HasCoSigner": "Yes"
    }
    response = client.post("/api/v1/predictions", json=payload)
    assert response.status_code == 201
    data = response.json()
    assert "application_id" in data
    assert data["application_id"].startswith("APP-")
    assert data["predicted_class"] in [0, 1]
    assert 0.0 <= data["default_probability"] <= 1.0
    assert 0.0 <= data["non_default_probability"] <= 1.0
    assert abs((data["default_probability"] + data["non_default_probability"]) - 1.0) < 0.01
    assert data["risk_level"] in ["Low Risk", "Medium Risk", "High Risk"]
    assert len(data["top_factors"]) > 0

def test_predict_endpoint_invalid_values():
    # Age below 18, Credit score above 850
    invalid_payload = {
        "Age": 15,
        "Income": -500,
        "LoanAmount": 50587.0,
        "CreditScore": 999,
        "MonthsEmployed": 80,
        "NumCreditLines": 4,
        "InterestRate": 15.23,
        "LoanTerm": 36,
        "DTIRatio": 1.44, # Out of range (max 1.0)
        "Education": "InvalidDegree",
        "EmploymentType": "Full-time",
        "MaritalStatus": "Divorced",
        "HasMortgage": "Yes",
        "HasDependents": "Yes",
        "LoanPurpose": "Other",
        "HasCoSigner": "Yes"
    }
    response = client.post("/api/v1/predictions", json=invalid_payload)
    assert response.status_code == 422 # Pydantic validation error

def test_dashboard_summary():
    response = client.get("/api/v1/dashboard/summary")
    assert response.status_code == 200
    data = response.json()
    assert "total_applications" in data
    assert "predicted_defaults" in data
    assert "predicted_non_defaults" in data
    assert "default_rate" in data
    assert data["total_applications"] >= 0

def test_dashboard_trends():
    response = client.get("/api/v1/dashboard/trends")
    assert response.status_code == 200
    data = response.json()
    assert "summary" in data
    assert "risk_distribution" in data
    assert "trends" in data
    assert "recent_predictions" in data

def test_prediction_history():
    response = client.get("/api/v1/predictions?page=1&page_size=5")
    assert response.status_code == 200
    data = response.json()
    assert "items" in data
    assert "total" in data
    assert "page" in data
    assert data["page"] == 1
    assert data["page_size"] == 5

def test_prediction_detail():
    # First get an application id from history
    hist_resp = client.get("/api/v1/predictions?page=1&page_size=1")
    items = hist_resp.json().get("items", [])
    if items:
        app_id = items[0]["application_id"]
        detail_resp = client.get(f"/api/v1/predictions/{app_id}")
        assert detail_resp.status_code == 200
        detail = detail_resp.json()
        assert detail["application_id"] == app_id
        assert "input_data" in detail
