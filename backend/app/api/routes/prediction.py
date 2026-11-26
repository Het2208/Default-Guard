"""Prediction and inference routes."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from backend.app.database.connection import get_db
from backend.app.schemas.loan_schema import (
    LoanApplicationInput,
    PredictionResponse,
    ModelStatusResponse
)
from backend.app.services.prediction_service import prediction_service
from backend.app.services.model_service import model_service

router = APIRouter(tags=["Predictions"])

@router.post("/predictions", response_model=PredictionResponse, status_code=status.HTTP_201_CREATED)
def create_prediction(
    application: LoanApplicationInput,
    db: Session = Depends(get_db)
):
    """
    Submit loan applicant features, run ML model inference, calculate risk probabilities,
    and persist results into database.
    """
    try:
        result = prediction_service.predict(application, db)
        return result
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error evaluating loan application: {str(e)}"
        )

@router.get("/model/status", response_model=ModelStatusResponse)
def get_model_status():
    """Returns model health, metadata, feature count, and loaded classes."""
    try:
        return model_service.get_model_info()
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Model unavailable: {str(e)}"
        )
