import React from 'react';
import { Link } from 'react-router-dom';
import { Eye, ArrowRight, CheckCircle2, AlertTriangle } from 'lucide-react';
import { formatCurrency, formatPercent, formatDate } from '../../utils/formatters';

export default function RecentPredictionsTable({ predictions, onViewDetails }) {
  return (
    <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-xs overflow-hidden">
      <div className="p-5 flex items-center justify-between border-b border-[#E2E8F0]">
        <div>
          <h3 className="text-sm font-bold text-[#172033] uppercase tracking-wide">
            Recent Predictions
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">Latest 5 analyzed credit applications</p>
        </div>
        <Link
          to="/history"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700"
        >
          <span>View All History</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-[11px] font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200">
            <tr>
              <th className="px-6 py-3.5">Application ID</th>
              <th className="px-6 py-3.5">Date</th>
              <th className="px-6 py-3.5">Loan Amount</th>
              <th className="px-6 py-3.5">Credit Score</th>
              <th className="px-6 py-3.5">Default Prob.</th>
              <th className="px-6 py-3.5">Prediction Result</th>
              <th className="px-6 py-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {predictions && predictions.length > 0 ? (
              predictions.map((p) => {
                const isDefault = p.predicted_class === 1;
                return (
                  <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-4 font-mono font-medium text-xs text-slate-900">
                      {p.application_id}
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500">
                      {formatDate(p.created_at)}
                    </td>
                    <td className="px-6 py-4 font-medium text-xs text-slate-800">
                      {p.loan_amount ? formatCurrency(p.loan_amount) : '—'}
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-600">
                      {p.credit_score || '—'}
                    </td>
                    <td className="px-6 py-4 text-xs font-semibold">
                      <span className={isDefault ? 'text-red-600' : 'text-emerald-600'}>
                        {formatPercent(p.default_probability * 100)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {isDefault ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
                          <AlertTriangle className="h-3 w-3" />
                          Default
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="h-3 w-3" />
                          Non-Default
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => onViewDetails(p.application_id)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                        title="View Details"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={7} className="px-6 py-8 text-center text-xs text-slate-400">
                  No prediction records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
