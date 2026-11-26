import React from 'react';
import { 
  FileStack, 
  AlertTriangle, 
  CheckCircle2, 
  TrendingUp,
  Percent
} from 'lucide-react';
import { formatPercent } from '../../utils/formatters';

export default function KpiCards({ summary }) {
  const cards = [
    {
      title: 'Total Applications Analyzed',
      value: summary?.total_applications?.toLocaleString() || '0',
      description: 'Cumulative applications scored',
      icon: FileStack,
      iconBg: 'bg-blue-50 text-blue-600 border-blue-100',
    },
    {
      title: 'Predicted Non-Defaults',
      value: summary?.predicted_non_defaults?.toLocaleString() || '0',
      description: 'Applications deemed creditworthy',
      icon: CheckCircle2,
      iconBg: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    },
    {
      title: 'Predicted Defaults',
      value: summary?.predicted_defaults?.toLocaleString() || '0',
      description: 'High-risk default classifications',
      icon: AlertTriangle,
      iconBg: 'bg-red-50 text-red-600 border-red-100',
    },
    {
      title: 'Default Prediction Rate',
      value: formatPercent(summary?.default_rate || 0),
      description: 'Percentage of default outcomes',
      icon: Percent,
      iconBg: 'bg-amber-50 text-amber-600 border-amber-100',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {cards.map((card, index) => (
        <div
          key={index}
          className="bg-white rounded-xl p-5 border border-[#E2E8F0] shadow-xs hover:shadow-sm transition-shadow duration-200"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {card.title}
            </span>
            <div className={`p-2.5 rounded-lg border ${card.iconBg}`}>
              <card.icon className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-[#172033] tracking-tight">{card.value}</h3>
            <p className="text-xs text-slate-500 mt-1">{card.description}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
