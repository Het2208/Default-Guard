"""Dashboard analytics routes."""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from backend.app.database.connection import get_db
from backend.app.schemas.loan_schema import (
    DashboardSummary,
    DashboardTrendsResponse
)
from backend.app.services.analytics_service import analytics_service

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

@router.get("/summary", response_model=DashboardSummary)
def get_dashboard_summary(db: Session = Depends(get_db)):
    """Fetch top KPI metrics: Total Analyzed, Defaults, Non-Defaults, Default Rate."""
    return analytics_service.get_dashboard_summary(db)

@router.get("/trends", response_model=DashboardTrendsResponse)
def get_dashboard_trends(db: Session = Depends(get_db)):
    """Fetch complete dashboard analytics including time-series trends, risk breakdown, and recent records."""
    return analytics_service.get_dashboard_data(db)
