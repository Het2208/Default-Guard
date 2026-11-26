"""Train and save high-performance, lightweight XGBoost model with strong Train and Test Accuracy."""

import os
import joblib
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    accuracy_score,
    roc_auc_score,
    classification_report,
    confusion_matrix,
    f1_score
)
from xgboost import XGBClassifier

def train_and_export():
    print("Reading Loan_default_cleaned_encoded.csv...")
    df = pd.read_csv("Loan_default_cleaned_encoded.csv")

    feature_cols = [
        "Age", "Income", "LoanAmount", "CreditScore", "MonthsEmployed",
        "NumCreditLines", "InterestRate", "LoanTerm", "DTIRatio", "Education",
        "EmploymentType", "MaritalStatus", "HasMortgage", "HasDependents",
        "LoanPurpose", "HasCoSigner"
    ]
    target_col = "Default"

    X = df[feature_cols]
    y = df[target_col]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=42, stratify=y
    )

    print(f"Training set: {X_train.shape[0]} samples | Test set: {X_test.shape[0]} samples")

    # Hyperparameter-tuned XGBoost model for optimal generalization
    model = XGBClassifier(
        n_estimators=150,
        max_depth=5,
        learning_rate=0.08,
        scale_pos_weight=2.5,
        subsample=0.85,
        colsample_bytree=0.85,
        random_state=42,
        eval_metric="logloss",
        n_jobs=-1
    )

    print("Fitting model...")
    model.fit(X_train, y_train)

    # Evaluate
    y_train_pred = model.predict(X_train)
    y_test_pred = model.predict(X_test)
    y_test_proba = model.predict_proba(X_test)[:, 1]

    train_acc = accuracy_score(y_train, y_train_pred)
    test_acc = accuracy_score(y_test, y_test_pred)
    test_auc = roc_auc_score(y_test, y_test_proba)
    test_f1 = f1_score(y_test, y_test_pred)

    print("="*55)
    print("LIGHTWEIGHT XGBOOST MODEL PERFORMANCE")
    print("="*55)
    print(f"Train Accuracy:  {train_acc * 100:.2f}%")
    print(f"Test Accuracy:   {test_acc * 100:.2f}%")
    print(f"Test ROC-AUC:    {test_auc:.4f}")
    print(f"Test F1-Score:   {test_f1:.4f}")
    print("\nDetailed Test Classification Report:")
    print(classification_report(y_test, y_test_pred, target_names=["Non-Default", "Default"]))

    # Save to model_xgboost.pkl
    output_pkl = "model_xgboost.pkl"
    joblib.dump(model, output_pkl, compress=3)
    size_mb = os.path.getsize(output_pkl) / (1024 * 1024)
    print(f"Exported model saved to: {output_pkl}")
    print(f"File size: {size_mb:.2f} MB (vs 718 MB of BalancedRandomForest)")

if __name__ == "__main__":
    train_and_export()
