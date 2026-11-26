"""Database models for DefaultGuard."""

from datetime import datetime
from sqlalchemy import Column, Integer, Float, String, DateTime, JSON, Index
from sqlalchemy.orm import declarative_base

Base = declarative_base()

class PredictionRecord(Base):
    __tablename__ = "prediction_history"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    application_id = Column(String(64), unique=True, index=True, nullable=False)
    
    # Input data stored as JSON
    input_data = Column(JSON, nullable=False)
    
    # Model Outputs
    predicted_class = Column(Integer, nullable=False, index=True) # 0 = Non-Default, 1 = Default
    prediction_label = Column(String(32), nullable=False) # "Non-Default" / "Default"
    default_probability = Column(Float, nullable=False)
    non_default_probability = Column(Float, nullable=False)
    risk_level = Column(String(32), nullable=False, index=True) # "Low", "Medium", "High"
    
    # Key Factors / Explanations
    top_factors = Column(JSON, nullable=True)
    
    # Metadata
    model_version = Column(String(64), default="BalancedRandomForest_v1.0")
    created_at = Column(DateTime, default=datetime.utcnow, index=True, nullable=False)

    __table_args__ = (
        Index("idx_created_at_desc", created_at.desc()),
        Index("idx_predicted_class_created_at", predicted_class, created_at.desc()),
    )
