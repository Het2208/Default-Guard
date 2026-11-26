# DefaultGuard — Production-Ready Bank Loan Default Prediction Platform

DefaultGuard is an enterprise credit-risk analytics platform designed for banking and lending institutions. It pairs a high-performance **FastAPI** backend with a modern, responsive **React + Vite** frontend to score loan default probability using a pre-trained **Balanced Random Forest** Machine Learning pipeline.

---

## 🏛️ System Architecture

```text
DefaultGuard/
├── backend/
│   ├── app/
│   │   ├── main.py                    # FastAPI application entrypoint & lifespan
│   │   ├── api/routes/
│   │   │   ├── prediction.py          # Prediction scoring & model status APIs
│   │   │   ├── dashboard.py           # Real-time KPI summaries & trend feeds
│   │   │   └── history.py             # Paginated audit trail & detailed records
│   │   ├── core/
│   │   │   ├── config.py              # Application settings & environment variables
│   │   │   └── logging.py             # Centralized structured logging
│   │   ├── schemas/
│   │   │   └── loan_schema.py         # Pydantic schemas, enums & exact categorical mappings
│   │   ├── services/
│   │   │   ├── model_service.py       # Thread-safe model artifact loader & metadata inspector
│   │   │   ├── prediction_service.py  # Preprocessing, inference, probabilities & factor scoring
│   │   │   └── analytics_service.py   # Database aggregation for dashboard KPIs and trends
│   │   └── database/
│   │       ├── connection.py          # SQLAlchemy engine & session manager
│   │       ├── models.py              # Prediction history database model
│   │       └── seed.py                # Database seeder for demo analytics
│   ├── tests/
│   │   └── test_api.py                # Unit & integration test suite
│   ├── requirements.txt               # Backend dependencies
│   ├── Dockerfile                     # Containerization for backend
│   └── .env.example                   # Environment configuration template
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/                # Persistent Navy Sidebar, Header, Layout
│   │   │   ├── ui/                    # DetailModal drawer, badges, controls
│   │   │   ├── dashboard/             # Top KPI cards, Recharts visualizations, recent table
│   │   │   └── prediction/            # Prediction outcome cards & risk gauges
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx          # Page 1: Financial Analytics Dashboard
│   │   │   ├── PredictDefault.jsx     # Page 2: 16-feature Loan Evaluation Form
│   │   │   └── PredictionHistory.jsx  # Page 3: Server-side Paginated Audit Table
│   │   ├── services/
│   │   │   └── api.js                 # Axios API service client
│   │   ├── utils/
│   │   │   └── formatters.js          # Currency, percentage, and date formatters
│   │   ├── App.jsx                    # React Router configuration
│   │   ├── main.jsx                   # React root mount
│   │   └── index.css                  # Tailwind styles
│   ├── package.json                   # React, Vite, Tailwind, Recharts, Lucide
│   ├── vite.config.js                 # Vite reverse-proxy configuration
│   ├── Dockerfile                     # Multi-stage production Nginx container
│   ├── nginx.conf                     # Nginx reverse proxy configuration
│   └── .env.example                   # Frontend environment template
│
├── balanced_random_forest.pkl         # Bundled trained ML model artifact
├── docker-compose.yml                 # Complete multi-container orchestration (PostgreSQL + Backend + Frontend)
└── README.md
```

---

## 🚀 Quickstart Guide

### Option 1: Local Development

#### 1. Backend Setup
```bash
# Navigate to project directory
cd Loan_Default_Prediction

# Activate your Python virtual environment (Python 3.11+ recommended)
# Install backend requirements
pip install -r backend/requirements.txt

# (Optional) Seed the database with sample evaluation records
python backend/app/database/seed.py

# Start FastAPI server with Uvicorn
uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload
```
The backend API documentation is now live at: `http://127.0.0.1:8000/docs`

#### 2. Frontend Setup
```bash
# Open a new terminal and navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start Vite development server
npm run dev
```
Open your browser at: `http://localhost:5173`

---

### Option 2: Docker Compose (Full Stack with PostgreSQL)

To start the complete production stack (PostgreSQL + FastAPI + Nginx React Frontend):

```bash
docker-compose up --build
```
- Web Application: `http://localhost`
- Backend API Docs: `http://localhost:8000/docs`
- PostgreSQL: `localhost:5432` (database: `defaultguard`)

---

## 🧠 Machine Learning Model & Preprocessing Pipeline

### Model Artifact
- **Type**: `imblearn.ensemble.BalancedRandomForestClassifier`
- **File**: `balanced_random_forest.pkl`
- **Class Labels**: `0` (Non-Default), `1` (Default)
- **Features Expected**: Exactly 16 features in sequential training order.

### Feature Schema & Exact Encodings

| Feature Name | Type | Range / Options | Encoding Value |
|---|---|---|---|
| `Age` | Numerical | 18 – 100 | Raw value |
| `Income` | Numerical | 1,000 – 10,000,000 | Raw float |
| `LoanAmount` | Numerical | 500 – 5,000,000 | Raw float |
| `CreditScore` | Numerical | 300 – 850 | Raw int |
| `MonthsEmployed` | Numerical | 0 – 720 | Raw int |
| `NumCreditLines` | Numerical | 1 – 50 | Raw int |
| `InterestRate` | Numerical | 0.5 – 50.0 | Raw float |
| `LoanTerm` | Numerical | 6 – 360 | Raw int |
| `DTIRatio` | Numerical | 0.0 – 1.0 | Raw float |
| `Education` | Categorical | Bachelor's, High School, Master's, PhD | `0`, `1`, `2`, `3` |
| `EmploymentType` | Categorical | Full-time, Part-time, Self-employed, Unemployed | `0`, `1`, `2`, `3` |
| `MaritalStatus` | Categorical | Divorced, Married, Single | `0`, `1`, `2` |
| `HasMortgage` | Categorical | No, Yes | `0`, `1` |
| `HasDependents` | Categorical | No, Yes | `0`, `1` |
| `LoanPurpose` | Categorical | Auto, Business, Education, Home, Other | `0`, `1`, `2`, `3`, `4` |
| `HasCoSigner` | Categorical | No, Yes | `0`, `1` |

---

## 📊 Website Pages

1. **Dashboard (`/`)**:
   - Real-time Top KPI cards: Total Applications Analyzed, Predicted Defaults, Predicted Non-Defaults, Default Prediction Rate.
   - Interactive Recharts Donut Chart (Default vs Non-Default split).
   - Time-series Prediction Activity Trends Line Chart (past 14 days).
   - Risk Tier Distribution Bar Chart (Low, Medium, High risk bands).
   - Recent 5 scored applications table with one-click full detail modal.

2. **Predict Default (`/predict`)**:
   - 4 logically grouped sections: Personal Profile, Employment & Income, Credit & Liabilities, and Loan Terms.
   - Pydantic and React Hook Form validation with helpful guidance notes.
   - Confirmation dialog before executing model inference.
   - Comprehensive result banner with probability gauges, risk stratification, and feature importance drivers.

3. **Prediction History (`/history`)**:
   - Server-side paginated table with sorting on application date and default probability.
   - Instant search by Application ID.
   - Filter by outcome (`Default` / `Non-Default`) and Risk Tier (`Low Risk`, `Medium Risk`, `High Risk`).
   - Detailed audit inspection modal.

---

## 🔒 Security & Reliability

- **No Model Exposure**: The model artifact remains strictly on the backend.
- **Robust Validation**: Double-layer validation with React Hook Form and Pydantic v2.
- **Data Integrity**: SQLite/PostgreSQL foreign key constraints, indexing on `application_id`, `created_at`, and `predicted_class`.
- **CORS Restricted**: Controlled origin access for secure communication between frontend and backend.
