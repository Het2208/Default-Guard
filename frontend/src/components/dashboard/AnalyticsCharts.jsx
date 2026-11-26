import React from 'react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip, 
  Legend,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  BarChart,
  Bar
} from 'recharts';

const DONUT_COLORS = ['#16A34A', '#DC2626'];
const RISK_COLORS = ['#16A34A', '#F59E0B', '#DC2626'];

export default function AnalyticsCharts({ summary, trends, riskDistribution }) {
  // 1. Donut data
  const donutData = [
    { name: 'Non-Default', value: summary?.predicted_non_defaults || 0 },
    { name: 'Default', value: summary?.predicted_defaults || 0 },
  ];

  // 2. Risk breakdown data
  const riskData = [
    { name: 'Low Risk', count: riskDistribution?.low_risk || 0, color: '#16A34A' },
    { name: 'Medium Risk', count: riskDistribution?.medium_risk || 0, color: '#F59E0B' },
    { name: 'High Risk', count: riskDistribution?.high_risk || 0, color: '#DC2626' },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Chart 1: Donut Distribution */}
      <div className="bg-white p-5 rounded-xl border border-[#E2E8F0] shadow-xs flex flex-col">
        <div>
          <h3 className="text-sm font-bold text-[#172033] uppercase tracking-wide">
            Loan Default Distribution
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">Classification split across all applications</p>
        </div>

        <div className="h-64 w-full mt-4 flex items-center justify-center">
          {summary?.total_applications > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donutData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {donutData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={DONUT_COLORS[index % DONUT_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(val) => [`${val} applications`, 'Count']}
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#E2E8F0', borderRadius: '8px', fontSize: '12px' }}
                />
                <Legend 
                  verticalAlign="bottom" 
                  height={36} 
                  iconType="circle"
                  formatter={(value) => <span className="text-xs text-slate-600 font-medium">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center text-xs text-slate-400">No predictions recorded yet</div>
          )}
        </div>
      </div>

      {/* Chart 2: Prediction Trends */}
      <div className="bg-white p-5 rounded-xl border border-[#E2E8F0] shadow-xs flex flex-col">
        <div>
          <h3 className="text-sm font-bold text-[#172033] uppercase tracking-wide">
            Prediction Activity Trends
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">Application volume over past 14 days</p>
        </div>

        <div className="h-64 w-full mt-4">
          {trends && trends.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis 
                  dataKey="date" 
                  tick={{ fontSize: 10, fill: '#64748B' }} 
                  tickFormatter={(val) => val.slice(5)} 
                />
                <YAxis tick={{ fontSize: 10, fill: '#64748B' }} allowDecimals={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#E2E8F0', borderRadius: '8px', fontSize: '12px' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="total" 
                  name="Total" 
                  stroke="#2563EB" 
                  strokeWidth={2.5} 
                  dot={{ r: 3 }} 
                  activeDot={{ r: 5 }} 
                />
                <Line 
                  type="monotone" 
                  dataKey="defaults" 
                  name="Defaults" 
                  stroke="#DC2626" 
                  strokeWidth={2} 
                  dot={{ r: 2 }} 
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full text-xs text-slate-400">
              No trend data available
            </div>
          )}
        </div>
      </div>

      {/* Chart 3: Risk Tier Stratification */}
      <div className="bg-white p-5 rounded-xl border border-[#E2E8F0] shadow-xs flex flex-col">
        <div>
          <h3 className="text-sm font-bold text-[#172033] uppercase tracking-wide">
            Risk Tier Distribution
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">Portfolio breakdown by probability risk bands</p>
        </div>

        <div className="h-64 w-full mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={riskData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} />
              <YAxis tick={{ fontSize: 10, fill: '#64748B' }} allowDecimals={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#ffffff', borderColor: '#E2E8F0', borderRadius: '8px', fontSize: '12px' }}
              />
              <Bar dataKey="count" name="Applications" radius={[6, 6, 0, 0]}>
                {riskData.map((entry, index) => (
                  <Cell key={`risk-cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
