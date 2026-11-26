"""Prediction service: preprocessing, inference, probability scoring, and database persistence."""

import uuid
import pandas as pd
from datetime import datetime
from sqlalchemy.orm import Session
from backend.app.core.config import settings
from backend.app.core.logging import logger
from backend.app.database.models import PredictionRecord
from backend.app.schemas.loan_schema import (
    LoanApplicationInput,
    PredictionResponse,
    PredictionFactor,
    EDUCATION_MAPPING,
    EMPLOYMENT_MAPPING,
    MARITAL_STATUS_MAPPING,
    YES_NO_MAPPING,
    LOAN_PURPOSE_MAPPING,
)
from backend.app.services.model_service import model_service

# Baseline population medians from Loan_default.csv for contextual risk assessment
POPULATION_BENCHMARKS = {
    "Age": 43.0,
    "Income": 82750.0,
    "LoanAmount": 127845.0,
    "CreditScore": 576.0,
    "MonthsEmployed": 59.0,
    "NumCreditLines": 2.0,
    "InterestRate": 13.53,
    "LoanTerm": 36.0,
    "DTIRatio": 0.51,
}

FEATURE_LABELS = {
    "Age": "Applicant Age",
    "Income": "Annual Income",
    "LoanAmount": "Loan Amount Requested",
    "CreditScore": "Credit Score (FICO)",
    "MonthsEmployed": "Employment Duration (Months)",
    "NumCreditLines": "Active Credit Lines",
    "InterestRate": "Interest Rate (%)",
    "LoanTerm": "Loan Term (Months)",
    "DTIRatio": "Debt-to-Income (DTI) Ratio",
    "Education": "Education Level",
    "EmploymentType": "Employment Type",
    "MaritalStatus": "Marital Status",
    "HasMortgage": "Active Mortgage",
    "HasDependents": "Financial Dependents",
    "LoanPurpose": "Loan Purpose",
    "HasCoSigner": "Loan Co-Signer",
}

class PredictionService:
    @staticmethod
    def preprocess_input(input_data: LoanApplicationInput) -> dict[str, float]:
        """Convert validated Pydantic schema into exact numeric/encoded feature representation matching model training."""
        encoded: dict[str, float] = {
            "Age": float(input_data.Age),
            "Income": float(input_data.Income),
            "LoanAmount": float(input_data.LoanAmount),
            "CreditScore": float(input_data.CreditScore),
            "MonthsEmployed": float(input_data.MonthsEmployed),
            "NumCreditLines": float(input_data.NumCreditLines),
            "InterestRate": float(input_data.InterestRate),
            "LoanTerm": float(input_data.LoanTerm),
            "DTIRatio": float(input_data.DTIRatio),
            "Education": float(EDUCATION_MAPPING[input_data.Education.value]),
            "EmploymentType": float(EMPLOYMENT_MAPPING[input_data.EmploymentType.value]),
            "MaritalStatus": float(MARITAL_STATUS_MAPPING[input_data.MaritalStatus.value]),
            "HasMortgage": float(YES_NO_MAPPING[input_data.HasMortgage.value]),
            "HasDependents": float(YES_NO_MAPPING[input_data.HasDependents.value]),
            "LoanPurpose": float(LOAN_PURPOSE_MAPPING[input_data.LoanPurpose.value]),
            "HasCoSigner": float(YES_NO_MAPPING[input_data.HasCoSigner.value]),
        }
        return encoded

    @staticmethod
    def compute_risk_level(default_prob: float) -> str:
        """Industry standard risk stratification based on model default probability."""
        if default_prob < 0.25:
            return "Low Risk"
        elif default_prob < 0.50:
            return "Medium Risk"
        else:
            return "High Risk"

    @classmethod
    def get_influential_factors(cls, input_data: LoanApplicationInput) -> list[PredictionFactor]:
        """Derive top influential risk factors based on model feature importances and applicant vs benchmark values."""
        importances = model_service.feature_importances
        factors = []
        raw_dict = input_data.model_dump()

        # Sort features by model importance
        sorted_features = sorted(importances.items(), key=lambda x: x[1], reverse=True)[:5]

        for feat_name, imp in sorted_features:
            val = raw_dict.get(feat_name)
            bench = POPULATION_BENCHMARKS.get(feat_name)
            
            # Contextual impact interpretation
            impact = "Neutral"
            if feat_name == "InterestRate":
                impact = "Increases Default Risk" if val > 14.0 else "Decreases Default Risk"
            elif feat_name == "Income":
                impact = "Decreases Default Risk" if val >= 75000 else "Increases Default Risk"
            elif feat_name == "CreditScore":
                impact = "Decreases Default Risk" if val >= 650 else "Increases Default Risk"
            elif feat_name == "DTIRatio":
                impact = "Increases Default Risk" if val >= 0.45 else "Decreases Default Risk"
            elif feat_name == "LoanAmount":
                impact = "Increases Default Risk" if val >= 120000 else "Decreases Default Risk"
            elif feat_name == "Age":
                impact = "Decreases Default Risk" if val >= 40 else "Neutral Risk Impact"
            elif feat_name == "MonthsEmployed":
                impact = "Decreases Default Risk" if val >= 48 else "Increases Default Risk"
            else:
                impact = "Factor Evaluated"

            factors.append(PredictionFactor(
                feature=feat_name,
                label=FEATURE_LABELS.get(feat_name, feat_name),
                applicant_value=val,
                importance=round(imp, 4),
                impact=impact
            ))

        return factors

    @classmethod
    def predict(cls, input_data: LoanApplicationInput, db: Session) -> PredictionResponse:
        """Run full preprocessing, inference, probability scoring, and database persistence."""
        model = model_service.model
        feature_names = model_service.feature_names
        classes = model_service.classes

        # 1. Preprocess & Encode
        encoded_dict = cls.preprocess_input(input_data)
        
        # 2. Build DataFrame preserving exact feature order
        ordered_data = {feat: [encoded_dict[feat]] for feat in feature_names}
        input_frame = pd.DataFrame(ordered_data)

        # 3. Model Inference
        predicted_class_raw = int(model.predict(input_frame)[0])
        
        # 4. Probability Calculation
        if hasattr(model, "predict_proba"):
            probabilities = model.predict_proba(input_frame)[0]
            # Probabilities ordered by classes_
            default_index = list(classes).index(1) if 1 in classes else 1
            non_default_index = list(classes).index(0) if 0 in classes else 0
            default_prob = float(probabilities[default_index])
            non_default_prob = float(probabilities[non_default_index])
        else:
            default_prob = 1.0 if predicted_class_raw == 1 else 0.0
            non_default_prob = 1.0 - default_prob

        # Apply classification threshold if probability is available
        threshold = settings.CLASSIFICATION_THRESHOLD
        predicted_class = 1 if default_prob >= threshold else 0
        prediction_label = "Default" if predicted_class == 1 else "Non-Default"
        risk_level = cls.compute_risk_level(default_prob)

        # Top influential factors
        top_factors = cls.get_influential_factors(input_data)
        top_factors_json = [f.model_dump() for f in top_factors]

        # 5. Generate Reference ID
        app_id = f"APP-{uuid.uuid4().hex[:8].upper()}"

        # 6. Save in database
        now = datetime.utcnow()
        model_version_name = f"{type(model).__name__}_v1.0"
        record = PredictionRecord(
            application_id=app_id,
            input_data=input_data.model_dump(mode="json"),
            predicted_class=predicted_class,
            prediction_label=prediction_label,
            default_probability=round(default_prob, 4),
            non_default_probability=round(non_default_prob, 4),
            risk_level=risk_level,
            top_factors=top_factors_json,
            model_version=model_version_name,
            created_at=now,
        )
        db.add(record)
        db.commit()
        db.refresh(record)

        logger.info(f"Generated prediction {app_id}: {prediction_label} (prob={default_prob:.4f})")

        return PredictionResponse(
            application_id=app_id,
            predicted_class=predicted_class,
            prediction_label=prediction_label,
            default_probability=round(default_prob, 4),
            non_default_probability=round(non_default_prob, 4),
            risk_level=risk_level,
            top_factors=top_factors,
            created_at=now,
            model_version=model_version_name
        )

prediction_service = PredictionService()
