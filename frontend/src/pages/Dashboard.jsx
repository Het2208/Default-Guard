import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  PlusCircle, 
  RefreshCw, 
  Activity, 
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react';
import KpiCards from '../components/dashboard/KpiCards';
import AnalyticsCharts from '../components/dashboard/AnalyticsCharts';
import RecentPredictionsTable from '../components/dashboard/RecentPredictionsTable';
import DetailModal from '../components/ui/DetailModal';
import { getDashboardTrends, getPredictionDetail } from '../services/api';

export default function Dashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);
  const [selectedDetail, setSelectedDetail] = useState(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getDashboardTrends();
      setData(res);
    } catch (err) {
      console.error("Dashboard fetch error:", err);
      setError("Unable to load live dashboard statistics. Please ensure backend is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleViewDetails = async (appId) => {
    try {
      const detail = await getPredictionDetail(appId);
      setSelectedDetail(detail);
    } catch (err) {
      console.error("Error fetching detail:", err);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-slate-500">
        <RefreshCw className="h-8 w-8 animate-spin text-blue-600 mb-3" />
        <p className="text-sm font-medium">Gathering credit portfolio analytics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-xl text-red-700 flex items-start gap-3">
        <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
        <div>
          <h4 className="font-semibold text-sm">Failed to connect to backend analytics</h4>
          <p className="text-xs text-red-600 mt-1">{error}</p>
          <button
            onClick={fetchDashboardData}
            className="mt-3 px-3 py-1.5 bg-red-600 text-white rounded-lg text-xs font-semibold hover:bg-red-700 transition"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-[#172033] tracking-tight">Executive Credit Risk Overview</h1>
          <p className="text-xs text-slate-500 mt-1">Live inference telemetry and application outcomes</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchDashboardData}
            className="p-2.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition"
            title="Refresh Data"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
          <button
            onClick={() => navigate('/predict')}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-sm shadow-blue-500/20 transition-all duration-150"
          >
            <PlusCircle className="h-4 w-4" />
            <span>New Risk Assessment</span>
          </button>
        </div>
      </div>

      {/* Top Metric KPIs */}
      <KpiCards summary={data?.summary} />

      {/* Charts Visualization Section */}
      <AnalyticsCharts
        summary={data?.summary}
        trends={data?.trends}
        riskDistribution={data?.risk_distribution}
      />

      {/* Recent Predictions Table */}
      <RecentPredictionsTable
        predictions={data?.recent_predictions}
        onViewDetails={handleViewDetails}
      />

      {/* Detailed Modal */}
      {selectedDetail && (
        <DetailModal
          detail={selectedDetail}
          onClose={() => setSelectedDetail(null)}
        />
      )}
    </div>
  );
}
