import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { 
  FileCheck2, 
  RotateCcw, 
  Send, 
  CheckCircle, 
  AlertCircle, 
  HelpCircle,
  Sparkles
} from 'lucide-react';
import { predictLoanDefault } from '../services/api';
import PredictionResult from '../components/prediction/PredictionResult';

// Default values from original Streamlit application
const DEFAULT_FORM_VALUES = {
  Age: 56,
  Income: 85994,
  LoanAmount: 50587,
  CreditScore: 520,
  MonthsEmployed: 80,
  NumCreditLines: 4,
  InterestRate: 15.23,
  LoanTerm: 36,
  DTIRatio: 0.44,
  Education: "Bachelor's",
  EmploymentType: "Full-time",
  MaritalStatus: "Divorced",
  HasMortgage: "Yes",
  HasDependents: "Yes",
  LoanPurpose: "Other",
  HasCoSigner: "Yes",
};

export default function PredictDefault() {
  const [submitting, setSubmitting] = useState(false);
  const [predictionResult, setPredictionResult] = useState(null);
  const [apiError, setApiError] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [pendingData, setPendingData] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: DEFAULT_FORM_VALUES,
  });

  const onSubmit = (data) => {
    // Stage data and request confirmation before execution
    setPendingData(data);
    setShowConfirm(true);
  };

  const handleConfirmPredict = async () => {
    if (!pendingData) return;
    try {
      setSubmitting(true);
      setApiError(null);
      setShowConfirm(false);

      // Cast numeric strings to numbers
      const payload = {
        ...pendingData,
        Age: parseInt(pendingData.Age, 10),
        Income: parseFloat(pendingData.Income),
        LoanAmount: parseFloat(pendingData.LoanAmount),
        CreditScore: parseInt(pendingData.CreditScore, 10),
        MonthsEmployed: parseInt(pendingData.MonthsEmployed, 10),
        NumCreditLines: parseInt(pendingData.NumCreditLines, 10),
        InterestRate: parseFloat(pendingData.InterestRate),
        LoanTerm: parseInt(pendingData.LoanTerm, 10),
        DTIRatio: parseFloat(pendingData.DTIRatio),
      };

      const result = await predictLoanDefault(payload);
      setPredictionResult(result);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error("Prediction error:", err);
      setApiError(err.response?.data?.detail || "Inference failed. Please check backend connection.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetForm = () => {
    reset(DEFAULT_FORM_VALUES);
    setPredictionResult(null);
    setApiError(null);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Title & Introduction */}
      <div>
        <h1 className="text-2xl font-bold text-[#172033] tracking-tight">Credit Risk Scoring Engine</h1>
        <p className="text-xs text-slate-500 mt-1">
          Evaluate bank loan applications against trained risk models using 16 behavioral & financial features.
        </p>
      </div>

      {apiError && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-center gap-3">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{apiError}</span>
        </div>
      )}

      {predictionResult ? (
        <PredictionResult
          result={predictionResult}
          onReset={() => setPredictionResult(null)}
        />
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* SECTION 1: Personal & Demographic Information */}
          <div className="bg-white rounded-xl border border-[#E2E8F0] p-6 shadow-xs">
            <h3 className="text-sm font-bold text-[#172033] uppercase tracking-wide flex items-center gap-2 border-b border-slate-100 pb-3 mb-4">
              <span className="h-6 w-6 rounded-full bg-blue-100 text-blue-700 text-xs flex items-center justify-center font-bold">1</span>
              Personal & Demographic Profile
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Age */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Applicant Age <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  {...register("Age", { required: "Age is required", min: 18, max: 100 })}
                  className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  placeholder="e.g. 35"
                />
                {errors.Age && <p className="text-[11px] text-red-600 mt-1">{errors.Age.message}</p>}
                <p className="text-[11px] text-slate-400 mt-1">Valid range: 18 to 100 years</p>
              </div>

              {/* Education */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Education Level <span className="text-red-500">*</span>
                </label>
                <select
                  {...register("Education", { required: true })}
                  className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                >
                  <option value="High School">High School</option>
                  <option value="Bachelor's">Bachelor's</option>
                  <option value="Master's">Master's</option>
                  <option value="PhD">PhD</option>
                </select>
              </div>

              {/* Marital Status */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Marital Status <span className="text-red-500">*</span>
                </label>
                <select
                  {...register("MaritalStatus", { required: true })}
                  className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                >
                  <option value="Single">Single</option>
                  <option value="Married">Married</option>
                  <option value="Divorced">Divorced</option>
                </select>
              </div>

              {/* Has Dependents */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Financial Dependents <span className="text-red-500">*</span>
                </label>
                <select
                  {...register("HasDependents", { required: true })}
                  className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                >
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                </select>
              </div>
            </div>
          </div>

          {/* SECTION 2: Employment & Financial Information */}
          <div className="bg-white rounded-xl border border-[#E2E8F0] p-6 shadow-xs">
            <h3 className="text-sm font-bold text-[#172033] uppercase tracking-wide flex items-center gap-2 border-b border-slate-100 pb-3 mb-4">
              <span className="h-6 w-6 rounded-full bg-blue-100 text-blue-700 text-xs flex items-center justify-center font-bold">2</span>
              Employment & Income Details
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Annual Income */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Annual Income ($) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  step="any"
                  {...register("Income", { required: "Annual income is required", min: 1000 })}
                  className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  placeholder="e.g. 75000"
                />
                {errors.Income && <p className="text-[11px] text-red-600 mt-1">{errors.Income.message}</p>}
                <p className="text-[11px] text-slate-400 mt-1">Total verifiable yearly gross revenue</p>
              </div>

              {/* Employment Type */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Employment Type <span className="text-red-500">*</span>
                </label>
                <select
                  {...register("EmploymentType", { required: true })}
                  className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                >
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Self-employed">Self-employed</option>
                  <option value="Unemployed">Unemployed</option>
                </select>
              </div>

              {/* Months Employed */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Months in Current Employment <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  {...register("MonthsEmployed", { required: true, min: 0, max: 720 })}
                  className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  placeholder="e.g. 48"
                />
                <p className="text-[11px] text-slate-400 mt-1">Months tenure with current employer</p>
              </div>

              {/* DTI Ratio */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Debt-to-Income (DTI) Ratio <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  {...register("DTIRatio", { required: true, min: 0.0, max: 1.0 })}
                  className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  placeholder="e.g. 0.35"
                />
                <p className="text-[11px] text-slate-400 mt-1">Ratio between 0.0 and 1.0</p>
              </div>
            </div>
          </div>

          {/* SECTION 3: Credit History */}
          <div className="bg-white rounded-xl border border-[#E2E8F0] p-6 shadow-xs">
            <h3 className="text-sm font-bold text-[#172033] uppercase tracking-wide flex items-center gap-2 border-b border-slate-100 pb-3 mb-4">
              <span className="h-6 w-6 rounded-full bg-blue-100 text-blue-700 text-xs flex items-center justify-center font-bold">3</span>
              Credit Profile & Liabilities
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Credit Score */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Credit Score (FICO) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  {...register("CreditScore", { required: "Credit score is required", min: 300, max: 850 })}
                  className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  placeholder="300 - 850"
                />
                {errors.CreditScore && <p className="text-[11px] text-red-600 mt-1">{errors.CreditScore.message}</p>}
                <p className="text-[11px] text-slate-400 mt-1">Standard credit bureau rating (300 to 850)</p>
              </div>

              {/* Number of Credit Lines */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Active Credit Lines <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  {...register("NumCreditLines", { required: true, min: 1, max: 50 })}
                  className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  placeholder="e.g. 4"
                />
                <p className="text-[11px] text-slate-400 mt-1">Open credit cards, loans, or lines of credit</p>
              </div>

              {/* Has Mortgage */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Active Mortgage <span className="text-red-500">*</span>
                </label>
                <select
                  {...register("HasMortgage", { required: true })}
                  className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                >
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                </select>
                <p className="text-[11px] text-slate-400 mt-1">Whether applicant has existing home financing</p>
              </div>

              {/* Has Co-Signer */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Loan Co-Signer <span className="text-red-500">*</span>
                </label>
                <select
                  {...register("HasCoSigner", { required: true })}
                  className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                >
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                </select>
                <p className="text-[11px] text-slate-400 mt-1">Secondary guarantor guarantee</p>
              </div>
            </div>
          </div>

          {/* SECTION 4: Loan Specifications */}
          <div className="bg-white rounded-xl border border-[#E2E8F0] p-6 shadow-xs">
            <h3 className="text-sm font-bold text-[#172033] uppercase tracking-wide flex items-center gap-2 border-b border-slate-100 pb-3 mb-4">
              <span className="h-6 w-6 rounded-full bg-blue-100 text-blue-700 text-xs flex items-center justify-center font-bold">4</span>
              Loan Request Terms
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Loan Amount */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Principal Amount ($) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  step="any"
                  {...register("LoanAmount", { required: "Loan amount is required", min: 500 })}
                  className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  placeholder="e.g. 50000"
                />
                {errors.LoanAmount && <p className="text-[11px] text-red-600 mt-1">{errors.LoanAmount.message}</p>}
              </div>

              {/* Interest Rate */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Interest Rate (%) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  {...register("InterestRate", { required: true, min: 0.5, max: 50.0 })}
                  className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  placeholder="e.g. 14.5"
                />
              </div>

              {/* Loan Term */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Loan Term (Months) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  {...register("LoanTerm", { required: true, min: 6, max: 360 })}
                  className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  placeholder="e.g. 36"
                />
              </div>

              {/* Loan Purpose */}
              <div className="md:col-span-3">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Loan Purpose <span className="text-red-500">*</span>
                </label>
                <select
                  {...register("LoanPurpose", { required: true })}
                  className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                >
                  <option value="Auto">Auto Financing</option>
                  <option value="Business">Small Business Commercial</option>
                  <option value="Education">Education Tuition</option>
                  <option value="Home">Home Purchase / Renovation</option>
                  <option value="Other">Other Personal Needs</option>
                </select>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={handleResetForm}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 text-xs font-semibold transition"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Reset Values</span>
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm shadow-blue-500/20 transition disabled:opacity-50"
            >
              <FileCheck2 className="h-4 w-4" />
              <span>{submitting ? 'Analyzing Application...' : 'Analyze Application'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Confirmation Step Dialog */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-xl max-w-md w-full border border-slate-200 p-6 shadow-xl animate-in fade-in zoom-in-95">
            <div className="h-10 w-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mb-4">
              <Sparkles className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Execute Model Inference?</h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              You are about to evaluate this loan application with the <strong>Balanced Random Forest</strong> risk pipeline. This will compute default probability and record the audit log into PostgreSQL database.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowConfirm(false)}
                className="px-4 py-2 text-xs font-semibold rounded-lg text-slate-600 hover:bg-slate-100 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmPredict}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition"
              >
                Confirm & Score
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
