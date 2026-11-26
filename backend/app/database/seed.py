"""Seed initial realistic loan prediction records from Loan_default.csv if database is empty."""

import os
import sys
from pathlib import Path

# Add project root to path
backend_dir = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(backend_dir))
sys.path.insert(0, str(backend_dir.parent))

import pandas as pd
from backend.app.database.connection import SessionLocal, init_db
from backend.app.database.models import PredictionRecord
from backend.app.schemas.loan_schema import LoanApplicationInput
from backend.app.services.prediction_service import prediction_service

def seed():
    init_db()
    db = SessionLocal()
    existing_count = db.query(PredictionRecord).count()
    if existing_count > 0:
        print(f"Database already has {existing_count} records. Skipping seed.")
        db.close()
        return

    csv_path = backend_dir.parent / "Loan_default.csv"
    if not csv_path.exists():
        print(f"CSV not found at {csv_path}, skipping seed.")
        db.close()
        return

    print("Seeding initial 25 records from Loan_default.csv for realistic dashboard analytics...")
    df = pd.read_csv(csv_path, nrows=25)
    
    for idx, row in df.iterrows():
        try:
            app_input = LoanApplicationInput(
                Age=int(row["Age"]),
                Income=float(row["Income"]),
                LoanAmount=float(row["LoanAmount"]),
                CreditScore=int(row["CreditScore"]),
                MonthsEmployed=int(row["MonthsEmployed"]),
                NumCreditLines=int(row["NumCreditLines"]),
                InterestRate=float(row["InterestRate"]),
                LoanTerm=int(row["LoanTerm"]),
                DTIRatio=float(row["DTIRatio"]),
                Education=str(row["Education"]),
                EmploymentType=str(row["EmploymentType"]),
                MaritalStatus=str(row["MaritalStatus"]),
                HasMortgage=str(row["HasMortgage"]),
                HasDependents=str(row["HasDependents"]),
                LoanPurpose=str(row["LoanPurpose"]),
                HasCoSigner=str(row["HasCoSigner"]),
            )
            prediction_service.predict(app_input, db)
        except Exception as e:
            print(f"Error seeding row {idx}: {e}")

    final_count = db.query(PredictionRecord).count()
    print(f"Successfully seeded {final_count} records.")
    db.close()

if __name__ == "__main__":
    seed()
