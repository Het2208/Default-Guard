"""Analytics service for dashboard summaries and historical trends."""

from datetime import datetime, timedelta
from typing import List, Dict, Any
from sqlalchemy import func
from sqlalchemy.orm import Session
from backend.app.database.models import PredictionRecord
from backend.app.schemas.loan_schema import (
    DashboardSummary,
    TrendPoint,
    RiskDistribution,
    DashboardTrendsResponse,
    PredictionListItem,
)

class AnalyticsService:
    @staticmethod
    def get_dashboard_summary(db: Session) -> DashboardSummary:
        total = db.query(func.count(PredictionRecord.id)).scalar() or 0
        defaults = db.query(func.count(PredictionRecord.id)).filter(
            PredictionRecord.predicted_class == 1
        ).scalar() or 0
        non_defaults = total - defaults

        default_rate = round((defaults / total * 100.0), 2) if total > 0 else 0.0

        return DashboardSummary(
            total_applications=total,
            predicted_defaults=defaults,
            predicted_non_defaults=non_defaults,
            default_rate=default_rate
        )

    @staticmethod
    def get_risk_distribution(db: Session) -> RiskDistribution:
        low = db.query(func.count(PredictionRecord.id)).filter(
            PredictionRecord.risk_level == "Low Risk"
        ).scalar() or 0
        med = db.query(func.count(PredictionRecord.id)).filter(
            PredictionRecord.risk_level == "Medium Risk"
        ).scalar() or 0
        high = db.query(func.count(PredictionRecord.id)).filter(
            PredictionRecord.risk_level == "High Risk"
        ).scalar() or 0

        return RiskDistribution(
            low_risk=low,
            medium_risk=med,
            high_risk=high
        )

    @staticmethod
    def get_trends(db: Session, days: int = 14) -> List[TrendPoint]:
        cutoff = datetime.utcnow() - timedelta(days=days)
        records = db.query(
            func.date(PredictionRecord.created_at).label("pred_date"),
            PredictionRecord.predicted_class,
            func.count(PredictionRecord.id).label("count")
        ).filter(
            PredictionRecord.created_at >= cutoff
        ).group_by(
            func.date(PredictionRecord.created_at),
            PredictionRecord.predicted_class
        ).all()

        trend_dict: Dict[str, Dict[str, int]] = {}
        # Prepopulate past days so charts have consecutive dates
        for i in range(days + 1):
            d_str = (cutoff + timedelta(days=i)).strftime("%Y-%m-%d")
            trend_dict[d_str] = {"total": 0, "defaults": 0, "non_defaults": 0}

        for row in records:
            d_str = str(row.pred_date)
            if d_str not in trend_dict:
                trend_dict[d_str] = {"total": 0, "defaults": 0, "non_defaults": 0}
            count = int(row.count)
            trend_dict[d_str]["total"] += count
            if row.predicted_class == 1:
                trend_dict[d_str]["defaults"] += count
            else:
                trend_dict[d_str]["non_defaults"] += count

        sorted_trends = [
            TrendPoint(
                date=k,
                total=v["total"],
                defaults=v["defaults"],
                non_defaults=v["non_defaults"]
            )
            for k, v in sorted(trend_dict.items())
        ]
        return sorted_trends

    @classmethod
    def get_dashboard_data(cls, db: Session) -> DashboardTrendsResponse:
        summary = cls.get_dashboard_summary(db)
        risk_dist = cls.get_risk_distribution(db)
        trends = cls.get_trends(db, days=14)

        # 5 most recent predictions
        recent = db.query(PredictionRecord).order_by(
            PredictionRecord.created_at.desc()
        ).limit(5).all()

        recent_items = []
        for r in recent:
            input_data = r.input_data or {}
            recent_items.append(PredictionListItem(
                id=r.id,
                application_id=r.application_id,
                predicted_class=r.predicted_class,
                prediction_label=r.prediction_label,
                default_probability=r.default_probability,
                non_default_probability=r.non_default_probability,
                risk_level=r.risk_level,
                loan_amount=float(input_data.get("LoanAmount", 0.0)) if "LoanAmount" in input_data else None,
                income=float(input_data.get("Income", 0.0)) if "Income" in input_data else None,
                credit_score=int(input_data.get("CreditScore", 0)) if "CreditScore" in input_data else None,
                created_at=r.created_at
            ))

        return DashboardTrendsResponse(
            summary=summary,
            risk_distribution=risk_dist,
            trends=trends,
            recent_predictions=recent_items
        )

analytics_service = AnalyticsService()
