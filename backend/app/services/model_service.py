"""Model loading and caching service."""

import joblib
from pathlib import Path
from typing import Any, Optional
from backend.app.core.config import settings
from backend.app.core.logging import logger

class ModelService:
    _instance: Optional["ModelService"] = None
    _model: Any = None
    _feature_names: list[str] = []
    _classes: list[int] = []
    _feature_importances: dict[str, float] = {}

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(ModelService, cls).__new__(cls)
        return cls._instance

    def load_model(self) -> Any:
        if self._model is not None:
            return self._model

        model_path = Path(settings.MODEL_PATH)
        if not model_path.is_file():
            # Try looking relative to project root
            alt_path = Path(__file__).resolve().parent.parent.parent.parent / "balanced_random_forest.pkl"
            if alt_path.is_file():
                model_path = alt_path
            else:
                raise FileNotFoundError(f"Model file not found at {model_path} or {alt_path}")

        logger.info(f"Loading trained ML model artifact from: {model_path}")
        self._model = joblib.load(model_path)
        
        feature_names_raw = getattr(self._model, "feature_names_in_", None)
        if feature_names_raw is not None:
            self._feature_names = [str(name) for name in feature_names_raw]
        else:
            self._feature_names = [
                "Age", "Income", "LoanAmount", "CreditScore", "MonthsEmployed",
                "NumCreditLines", "InterestRate", "LoanTerm", "DTIRatio", "Education",
                "EmploymentType", "MaritalStatus", "HasMortgage", "HasDependents",
                "LoanPurpose", "HasCoSigner"
            ]

        classes_raw = getattr(self._model, "classes_", None)
        if classes_raw is not None:
            self._classes = [int(c) for c in classes_raw]
        else:
            self._classes = [0, 1]

        if hasattr(self._model, "feature_importances_"):
            self._feature_importances = dict(zip(self._feature_names, [float(fi) for fi in self._model.feature_importances_]))

        logger.info(f"Model loaded successfully: {type(self._model).__name__} with {len(self._feature_names)} features.")
        return self._model

    @property
    def model(self) -> Any:
        if self._model is None:
            return self.load_model()
        return self._model

    @property
    def feature_names(self) -> list[str]:
        if not self._feature_names:
            self.load_model()
        return self._feature_names

    @property
    def classes(self) -> list[int]:
        if not self._classes:
            self.load_model()
        return self._classes

    @property
    def feature_importances(self) -> dict[str, float]:
        if not self._feature_importances:
            self.load_model()
        return self._feature_importances

    def get_model_info(self) -> dict:
        m = self.model
        return {
            "status": "healthy" if m is not None else "unavailable",
            "model_type": f"{type(m).__module__}.{type(m).__name__}",
            "is_pipeline": hasattr(m, "named_steps"),
            "feature_count": getattr(m, "n_features_in_", len(self.feature_names)),
            "feature_names": self.feature_names,
            "classes": self.classes,
            "supports_probability": callable(getattr(m, "predict_proba", None)),
            "model_version": "BalancedRandomForest_v1.0"
        }

model_service = ModelService()
