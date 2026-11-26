"""Prediction history and record inspection routes."""

import math
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import desc, asc
from backend.app.database.connection import get_db
from backend.app.database.models import PredictionRecord
from backend.app.schemas.loan_schema import (
    PredictionHistoryResponse,
    PredictionListItem,
)

router = APIRouter(prefix="/predictions", tags=["History"])

@router.get("", response_model=PredictionHistoryResponse)
def get_prediction_history(
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(10, ge=1, le=100, description="Items per page"),
    search: Optional[str] = Query(None, description="Search by Application ID"),
    prediction_result: Optional[str] = Query(None, description="Filter by 'Default' or 'Non-Default'"),
    risk_level: Optional[str] = Query(None, description="Filter by Risk Level: 'Low Risk', 'Medium Risk', 'High Risk'"),
    sort_by: str = Query("created_at", description="Field to sort by: 'created_at', 'default_probability'"),
    sort_order: str = Query("desc", description="Sort order: 'asc' or 'desc'"),
    db: Session = Depends(get_db)
):
    """
    Fetch paginated, filtered, and sorted loan default prediction history.
    """
    query = db.query(PredictionRecord)

    if search:
        search_clean = f"%{search.strip().upper()}%"
        query = query.filter(PredictionRecord.application_id.ilike(search_clean))

    if prediction_result:
        if prediction_result.lower() == "default":
            query = query.filter(PredictionRecord.predicted_class == 1)
        elif prediction_result.lower() in ("non-default", "non_default"):
            query = query.filter(PredictionRecord.predicted_class == 0)

    if risk_level:
        query = query.filter(PredictionRecord.risk_level.ilike(f"%{risk_level.strip()}%"))

    # Sorting
    sort_column = PredictionRecord.created_at
    if sort_by == "default_probability":
        sort_column = PredictionRecord.default_probability

    if sort_order.lower() == "asc":
        query = query.order_by(asc(sort_column))
    else:
        query = query.order_by(desc(sort_column))

    total = query.count()
    total_pages = math.ceil(total / page_size) if total > 0 else 1
    offset = (page - 1) * page_size
    records = query.offset(offset).limit(page_size).all()

    items = []
    for r in records:
        inp = r.input_data or {}
        items.append(PredictionListItem(
            id=r.id,
            application_id=r.application_id,
            predicted_class=r.predicted_class,
            prediction_label=r.prediction_label,
            default_probability=r.default_probability,
            non_default_probability=r.non_default_probability,
            risk_level=r.risk_level,
            loan_amount=float(inp.get("LoanAmount", 0.0)) if "LoanAmount" in inp else None,
            income=float(inp.get("Income", 0.0)) if "Income" in inp else None,
            credit_score=int(inp.get("CreditScore", 0)) if "CreditScore" in inp else None,
            created_at=r.created_at
        ))

    return PredictionHistoryResponse(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages
    )

@router.get("/{application_id}")
def get_prediction_detail(application_id: str, db: Session = Depends(get_db)):
    """Fetch complete raw input data, outputs, risk levels, and top factors for a specific loan application."""
    record = db.query(PredictionRecord).filter(
        PredictionRecord.application_id == application_id.strip()
    ).first()

    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Application record '{application_id}' not found."
        )

    return {
        "id": record.id,
        "application_id": record.application_id,
        "predicted_class": record.predicted_class,
        "prediction_label": record.prediction_label,
        "default_probability": record.default_probability,
        "non_default_probability": record.non_default_probability,
        "risk_level": record.risk_level,
        "input_data": record.input_data,
        "top_factors": record.top_factors,
        "model_version": record.model_version,
        "created_at": record.created_at,
    }
