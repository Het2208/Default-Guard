import React from 'react';
import { 
  X, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldCheck, 
  Clock, 
  User, 
  DollarSign, 
  FileText,
  TrendingUp,
  Percent
} from 'lucide-react';
import { formatCurrency, formatPercent, formatDate } from '../../utils/formatters';

export default function DetailModal({ detail, onClose }) {
  if (!detail) return null;

  const isDefault = detail.predicted_class === 1;
  const input = detail.input_data || {};

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full border border-[#E2E8F0] shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-200/70 text-slate-700">
                {detail.application_id}
              </span>
              <span className="text-xs text-slate-500">
                {formatDate(detail.created_at)}
              </span>
            </div>
            <h3 className="text-lg font-bold text-[#172033] mt-1">Application Evaluation Details</h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-200/50 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Prediction Outcome Card */}
        <div className="p-6">
          <div className={`p-5 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
            isDefault 
              ? 'bg-red-50/50 border-red-200 text-red-900' 
              : 'bg-emerald-50/50 border-emerald-200 text-emerald-900'
          }`}>
            <div className="flex items-center gap-3.5">
              <div className={`p-3 rounded-xl ${isDefault ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'}`}>
                {isDefault ? <AlertTriangle className="h-6 w-6" /> : <CheckCircle2 className="h-6 w-6" />}
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">Model Decision</p>
                <h4 className="text-xl font-bold tracking-tight">
                  {isDefault ? 'Predicted Default Risk' : 'Predicted Non-Default (Approved)'}
                </h4>
              </div>
            </div>

            <div className="flex sm:flex-col items-end gap-2 text-right">
              <div>
                <span className="text-xs text-slate-500 block">Default Probability</span>
                <span className={`text-lg font-bold ${isDefault ? 'text-red-600' : 'text-emerald-700'}`}>
                  {formatPercent(detail.default_probability * 100)}
                </span>
              </div>
              <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wider ${
                detail.risk_level === 'High Risk' ? 'bg-red-200 text-red-800' :
                detail.risk_level === 'Medium Risk' ? 'bg-amber-200 text-amber-800' : 'bg-emerald-200 text-emerald-800'
              }`}>
                {detail.risk_level}
              </span>
            </div>
          </div>

          {/* Form Parameters Submitted */}
          <div className="mt-6">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              Applicant Profile Data
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                <span className="text-[11px] text-slate-500 block">Age</span>
                <span className="text-sm font-semibold text-slate-800">{input.Age || '—'} yrs</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                <span className="text-[11px] text-slate-500 block">Income</span>
                <span className="text-sm font-semibold text-slate-800">{formatCurrency(input.Income)}</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                <span className="text-[11px] text-slate-500 block">Loan Amount</span>
                <span className="text-sm font-semibold text-slate-800">{formatCurrency(input.LoanAmount)}</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                <span className="text-[11px] text-slate-500 block">Credit Score</span>
                <span className="text-sm font-semibold text-slate-800">{input.CreditScore || '—'}</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                <span className="text-[11px] text-slate-500 block">Employment</span>
                <span className="text-sm font-semibold text-slate-800">{input.EmploymentType || '—'}</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                <span className="text-[11px] text-slate-500 block">Experience</span>
                <span className="text-sm font-semibold text-slate-800">{input.MonthsEmployed || 0} mos</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                <span className="text-[11px] text-slate-500 block">DTI Ratio</span>
                <span className="text-sm font-semibold text-slate-800">{Number(input.DTIRatio || 0).toFixed(2)}</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                <span className="text-[11px] text-slate-500 block">Interest Rate</span>
                <span className="text-sm font-semibold text-slate-800">{Number(input.InterestRate || 0).toFixed(2)}%</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                <span className="text-[11px] text-slate-500 block">Loan Term</span>
                <span className="text-sm font-semibold text-slate-800">{input.LoanTerm || '—'} mos</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                <span className="text-[11px] text-slate-500 block">Purpose</span>
                <span className="text-sm font-semibold text-slate-800">{input.LoanPurpose || '—'}</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                <span className="text-[11px] text-slate-500 block">Mortgage</span>
                <span className="text-sm font-semibold text-slate-800">{input.HasMortgage || '—'}</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                <span className="text-[11px] text-slate-500 block">Co-Signer</span>
                <span className="text-sm font-semibold text-slate-800">{input.HasCoSigner || '—'}</span>
              </div>
            </div>
          </div>

          {/* Top Influential Factors */}
          {detail.top_factors && detail.top_factors.length > 0 && (
            <div className="mt-6">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                Key Influential Risk Drivers (Feature Importance)
              </h4>
              <div className="space-y-2">
                {detail.top_factors.map((f, i) => (
                  <div key={i} className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 text-xs border border-slate-100">
                    <div>
                      <span className="font-semibold text-slate-800">{f.label}</span>
                      <span className="text-slate-500 ml-2">Value: {String(f.applicant_value)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                        f.impact.includes('Increases') 
                          ? 'bg-red-100 text-red-700' 
                          : 'bg-emerald-100 text-emerald-700'
                      }`}>
                        {f.impact}
                      </span>
                      <span className="text-slate-400 font-mono text-[11px]">
                        {(f.importance * 100).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Regulatory Disclaimer */}
          <div className="mt-6 p-3.5 bg-amber-50/70 rounded-xl border border-amber-200/60 text-[11px] text-amber-900 leading-relaxed">
            <strong>Advisory Note:</strong> This assessment is generated via a statistical Machine Learning model (Balanced Random Forest). It functions as decision-support risk analytics and should be synthesized with institutional underwriting credit policy before final approval.
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-semibold transition-colors"
          >
            Close Details
          </button>
        </div>
      </div>
    </div>
  );
}
