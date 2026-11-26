import React from 'react';
import { 
  CheckCircle2, 
  AlertTriangle, 
  ShieldAlert, 
  RotateCcw, 
  Calendar,
  Layers,
  ArrowRight,
  TrendingUp
} from 'lucide-react';
import { formatPercent, formatDate } from '../../utils/formatters';

export default function PredictionResult({ result, onReset }) {
  if (!result) return null;

  const isDefault = result.predicted_class === 1;

  return (
    <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm overflow-hidden animate-in fade-in zoom-in-95 duration-200">
      {/* Banner */}
      <div className={`p-8 ${
        isDefault 
          ? 'bg-gradient-to-r from-red-600 to-rose-700 text-white' 
          : 'bg-gradient-to-r from-emerald-600 to-teal-700 text-white'
      }`}>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="p-3.5 bg-white/15 backdrop-blur-xs rounded-2xl border border-white/20">
              {isDefault ? (
                <AlertTriangle className="h-8 w-8 text-white" />
              ) : (
                <CheckCircle2 className="h-8 w-8 text-white" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs uppercase px-2.5 py-0.5 rounded-full bg-white/20 font-semibold text-white tracking-wider">
                  {result.application_id}
                </span>
                <span className="text-xs text-white/80">
                  {formatDate(result.created_at)}
                </span>
              </div>
              <h2 className="text-2xl font-bold tracking-tight mt-1 text-white">
                {isDefault ? 'High Default Risk Predicted' : 'Non-Default Predicted (Creditworthy)'}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="px-4 py-2 rounded-xl bg-white/10 backdrop-blur-xs border border-white/20 text-center">
              <span className="text-[11px] uppercase tracking-wider text-white/80 block">Risk Tier</span>
              <span className="text-sm font-bold text-white tracking-wide">{result.risk_level}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Probability Gauge Cards */}
      <div className="p-8">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">
          Statistical Probability Breakdown
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Default Risk Card */}
          <div className={`p-5 rounded-xl border ${
            isDefault 
              ? 'bg-red-50/50 border-red-200' 
              : 'bg-slate-50 border-slate-200'
          }`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600">Default Probability</span>
              <span className={`text-xl font-bold ${isDefault ? 'text-red-600' : 'text-slate-800'}`}>
                {formatPercent(result.default_probability * 100)}
              </span>
            </div>
            <div className="w-full bg-slate-200 h-2.5 rounded-full mt-3 overflow-hidden">
              <div
                className="bg-red-600 h-2.5 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, Math.max(0, result.default_probability * 100))}%` }}
              ></div>
            </div>
            <p className="text-[11px] text-slate-500 mt-2">
              Decision threshold benchmark: 50.0%
            </p>
          </div>

          {/* Repayment Probability Card */}
          <div className={`p-5 rounded-xl border ${
            !isDefault 
              ? 'bg-emerald-50/50 border-emerald-200' 
              : 'bg-slate-50 border-slate-200'
          }`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600">Repayment (Non-Default) Probability</span>
              <span className={`text-xl font-bold ${!isDefault ? 'text-emerald-600' : 'text-slate-800'}`}>
                {formatPercent(result.non_default_probability * 100)}
              </span>
            </div>
            <div className="w-full bg-slate-200 h-2.5 rounded-full mt-3 overflow-hidden">
              <div
                className="bg-emerald-600 h-2.5 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, Math.max(0, result.non_default_probability * 100))}%` }}
              ></div>
            </div>
            <p className="text-[11px] text-slate-500 mt-2">
              Complement probability index
            </p>
          </div>
        </div>

        {/* Explainability / Top Factors */}
        {result.top_factors && result.top_factors.length > 0 && (
          <div className="mt-8">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              Key Risk Drivers Identified (Random Forest Feature Importances)
            </h3>
            <div className="space-y-2.5">
              {result.top_factors.map((factor, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <div>
                    <span className="font-semibold text-slate-800">{factor.label}</span>
                    <span className="text-slate-500 ml-2">
                      Applicant Value: <strong>{String(factor.applicant_value)}</strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-2.5 py-1 rounded-md text-[11px] font-semibold ${
                      factor.impact.includes('Increases')
                        ? 'bg-red-100 text-red-700'
                        : 'bg-emerald-100 text-emerald-700'
                    }`}>
                      {factor.impact}
                    </span>
                    <span className="text-slate-400 font-mono text-xs">
                      {(factor.importance * 100).toFixed(1)}% Weight
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Cautionary Regulatory Notice */}
        <div className="mt-8 p-4 bg-amber-50 rounded-xl border border-amber-200/80 text-xs text-amber-900 leading-relaxed flex items-start gap-3">
          <ShieldAlert className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <p>
            <strong>Regulatory & Governance Notice:</strong> {result.disclaimer}
          </p>
        </div>

        {/* Action Button */}
        <div className="mt-8 flex justify-end">
          <button
            onClick={onReset}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-sm transition"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Analyze Another Application</span>
          </button>
        </div>
      </div>
    </div>
  );
}
