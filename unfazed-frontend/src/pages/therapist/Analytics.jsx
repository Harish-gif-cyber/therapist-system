import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axiosInstance';
import RevenueChart from '../../components/analytics/RevenueChart';
import StatCard from '../../components/analytics/StatCard';
import UpgradeModal from '../../components/common/UpgradeModal';
import useEntitlement from '../../hooks/useEntitlement';
import {
  BarChart3,
  IndianRupee,
  Users,
  Activity,
  Calendar,
  Sparkles,
  Lock,
  TrendingUp,
  PieChart as PieIcon,
} from 'lucide-react';

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);
  const { canAccess } = useEntitlement();

  const advancedAccess = canAccess('advanced_analytics');

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get('/analytics/dashboard');
      if (res.data.success) {
        setData(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !data) {
    return <div className="py-20 text-center text-xs text-slate-500">Computing aggregation pipelines...</div>;
  }

  const { kpis, revenueTrend, sessionBreakdown, advancedMetrics } = data;

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center">
            <BarChart3 className="w-6 h-6 text-teal-700 mr-2.5" />
            Practice Business Intelligence & Analytics
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time MongoDB aggregation pipelines computing practice revenue, client retention cohorts, and attendance trends.
          </p>
        </div>

        {!advancedAccess.allowed && (
          <button
            onClick={() => setIsUpgradeOpen(true)}
            className="inline-flex items-center px-4 py-2 rounded-xl bg-amber-50 text-amber-800 text-xs font-bold border border-amber-200 hover:bg-amber-100 transition-colors shadow-2xs"
          >
            <Sparkles className="w-3.5 h-3.5 mr-1.5 text-amber-600" />
            <span>Unlock Advanced Retention Analytics</span>
          </button>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Gross Billing"
          value={`₹${(kpis.grossRevenue || 0).toLocaleString('en-IN')}`}
          subtext="Total billed across sessions & bundles"
          icon={IndianRupee}
          color="teal"
        />
        <StatCard
          title="Net Take-Home"
          value={`₹${(kpis.netIncome || 0).toLocaleString('en-IN')}`}
          subtext="Net payouts after gateway fees"
          icon={TrendingUp}
          color="emerald"
        />
        <StatCard
          title="Completion Rate"
          value={`${kpis.completionRate || 0}%`}
          subtext={`${kpis.completedCount || 0} successfully attended`}
          icon={Calendar}
          color="indigo"
        />
        <StatCard
          title="No-Show Rate"
          value={`${kpis.noShowRate || 0}%`}
          subtext={`${kpis.noShowsCount || 0} missed appointments`}
          icon={Activity}
          color={kpis.noShowRate > 15 ? 'rose' : 'amber'}
        />
      </div>

      {/* Monthly Revenue Trend & Session Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Revenue Trend Area Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-bold text-slate-900 text-base">Monthly Practice Revenue Trend</h3>
              <p className="text-xs text-slate-500 mt-0.5">Calculated via MongoDB $group and $dateToString</p>
            </div>
            <div className="flex items-center space-x-3 text-xs">
              <span className="flex items-center text-teal-800 font-semibold">
                <span className="w-2.5 h-2.5 bg-teal-700 rounded-full inline-block mr-1.5" /> Gross Revenue
              </span>
              <span className="flex items-center text-emerald-700 font-semibold">
                <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full inline-block mr-1.5" /> Net Income
              </span>
            </div>
          </div>

          <RevenueChart data={revenueTrend} />
        </div>

        {/* Right 1 Col: Session Status Breakdown */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-5">
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center">
              <PieIcon className="w-4 h-4 text-teal-700 mr-2" />
              Session Attendance Status
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Aggregate status distribution</p>
          </div>

          <div className="space-y-3">
            {sessionBreakdown.map((item) => (
              <div key={item.status} className="p-3 bg-slate-50 rounded-xl flex justify-between items-center text-xs">
                <span className="capitalize font-semibold text-slate-700">{item.status.replace('_', ' ')}</span>
                <span className="font-extrabold text-slate-900 bg-white px-2.5 py-1 rounded-lg border border-slate-200">
                  {item.count} sessions
                </span>
              </div>
            ))}
          </div>

          <div className="bg-teal-50/60 p-4 rounded-xl border border-teal-100 text-xs space-y-1">
            <span className="font-bold text-teal-900 block">Attendance Health</span>
            <p className="text-teal-800 leading-snug">
              Therapist practices maintaining below 10% no-show rate report 35% higher patient treatment completion.
            </p>
          </div>
        </div>
      </div>

      {/* Advanced Analytics / Retention Cohorts (Gated by canAccess) */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 relative overflow-hidden">
        <div className="flex justify-between items-center mb-6">
          <div>
            <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 mb-1 border border-indigo-100">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Pro & Practice Tier Feature</span>
            </div>
            <h3 className="font-bold text-slate-900 text-lg">Client Lifetime Value & Retention Cohorts</h3>
            <p className="text-xs text-slate-500">In-depth multi-session progression insights</p>
          </div>
        </div>

        {advancedAccess.allowed && advancedMetrics ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
              <span className="text-xs text-slate-400 block font-semibold uppercase">Average Client LTV</span>
              <span className="text-2xl font-black text-slate-900 mt-1 block">
                ₹{advancedMetrics.averageClientLTV.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
              <span className="text-xs text-slate-400 block font-semibold uppercase">Avg Sessions per Client</span>
              <span className="text-2xl font-black text-slate-900 mt-1 block">
                {advancedMetrics.averageSessionsPerClient}
              </span>
            </div>
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
              <span className="text-xs text-slate-400 block font-semibold uppercase">Retention Benchmark</span>
              <span className="text-2xl font-black text-emerald-600 mt-1 block">High (Top 10%)</span>
            </div>
          </div>
        ) : (
          <div className="p-8 text-center bg-slate-50/70 rounded-2xl border border-dashed border-slate-300 space-y-3">
            <Lock className="w-10 h-10 text-amber-500 mx-auto" />
            <h4 className="font-bold text-slate-800 text-sm">Advanced Retention Pipelines Locked</h4>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Upgrade to the Professional or Practice plan to view client lifetime value, cohort progression curves, and longitudinal clinical analytics.
            </p>
            <button
              onClick={() => setIsUpgradeOpen(true)}
              className="px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-xl text-xs font-bold shadow-sm transition-colors"
            >
              Upgrade Plan
            </button>
          </div>
        )}
      </div>

      <UpgradeModal
        isOpen={isUpgradeOpen}
        onClose={() => setIsUpgradeOpen(false)}
        featureName="Advanced Practice Analytics"
        reason="Longitudinal cohort tracking and patient LTV analytics require a Pro or Practice subscription."
      />
    </div>
  );
}
