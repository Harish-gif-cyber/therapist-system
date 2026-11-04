import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import axiosInstance from '../../api/axiosInstance';
import StatCard from '../../components/analytics/StatCard';
import Button from '../../components/common/Button';
import UpgradeModal from '../../components/common/UpgradeModal';
import {
  Users,
  Calendar,
  IndianRupee,
  Activity,
  ArrowRight,
  ExternalLink,
  Sparkles,
  Clock,
  CheckCircle,
  FileText,
  Mail,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { user, entitlements } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [leads, setLeads] = useState([]);
  const [kpis, setKpis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [sessionsRes, leadsRes, analyticsRes] = await Promise.all([
        axiosInstance.get('/scheduling/therapist-sessions'),
        axiosInstance.get('/therapists/leads'),
        axiosInstance.get('/analytics/dashboard'),
      ]);

      if (sessionsRes.data.success) setSessions(sessionsRes.data.sessions || []);
      if (leadsRes.data.success) setLeads(leadsRes.data.leads || []);
      if (analyticsRes.data.success) setKpis(analyticsRes.data.kpis);
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const currentTier = entitlements?.tier || user?.subscription_tier || 'Starter';
  const activeClients = entitlements?.usage?.activeClients ?? kpis?.activeClients ?? 0;
  const clientLimit = entitlements?.usage?.clientLimit ?? 5;
  const isLimitReached = entitlements?.usage?.isClientLimitReached;

  return (
    <div className="space-y-8 pb-12">
      {/* Welcome Banner & Branded Link Pill */}
      <div className="bg-gradient-to-r from-teal-800 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-teal-700/60 text-teal-100 text-xs font-semibold backdrop-blur-xs">
            <Sparkles className="w-3.5 h-3.5 text-teal-300" />
            <span>Practice Operating System</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome, {user?.name}
          </h1>
          <p className="text-sm text-teal-100/90 leading-relaxed">
            Your private practice hub is active. Share your branded link with clients to automate bookings, intake forms, clinical consent, and advance payments.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <a
              href={`/${user?.slug}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center px-4 py-2 rounded-xl bg-white text-teal-900 text-xs font-bold shadow-sm hover:bg-teal-50 transition-colors"
            >
              <span>View Branded Link (/{user?.slug})</span>
              <ExternalLink className="w-3.5 h-3.5 ml-1.5" />
            </a>

            {currentTier === 'Starter' && (
              <button
                onClick={() => setIsUpgradeOpen(true)}
                className="inline-flex items-center px-4 py-2 rounded-xl bg-teal-700/80 hover:bg-teal-700 text-white text-xs font-semibold transition-colors border border-teal-500/30"
              >
                <Sparkles className="w-3.5 h-3.5 mr-1.5 text-amber-300" />
                <span>Upgrade to Pro Plan</span>
              </button>
            )}
          </div>
        </div>

        {/* Subtle decorative background circle */}
        <div className="absolute -right-10 -bottom-10 w-64 h-64 rounded-full bg-teal-600/20 blur-2xl pointer-events-none" />
      </div>

      {/* KPI Cards (Aggregation-backed) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Active Clients"
          value={`${activeClients} ${clientLimit === -1 ? '' : `/ ${clientLimit}`}`}
          subtext={isLimitReached ? 'Plan limit reached' : 'Under active care'}
          icon={Users}
          color={isLimitReached ? 'rose' : 'teal'}
        />
        <StatCard
          title="Net Earnings"
          value={`₹${(kpis?.netIncome || 0).toLocaleString('en-IN')}`}
          subtext="Net payouts received"
          icon={IndianRupee}
          color="emerald"
        />
        <StatCard
          title="Total Sessions"
          value={kpis?.totalSessions || sessions.length}
          subtext="Conducted or booked"
          icon={Calendar}
          color="indigo"
        />
        <StatCard
          title="No-Show Rate"
          value={`${kpis?.noShowRate ?? 0}%`}
          subtext="Sessions marked no-show"
          icon={Activity}
          color={kpis?.noShowRate > 15 ? 'rose' : 'amber'}
        />
      </div>

      {/* Main Grid: Upcoming Sessions & Client Inquiries */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Upcoming Sessions */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-base font-bold text-slate-900 flex items-center">
              <Calendar className="w-4 h-4 text-teal-700 mr-2" />
              Upcoming Scheduled Sessions
            </h2>
            <Link to="/schedule" className="text-xs font-semibold text-teal-700 hover:text-teal-900 flex items-center">
              <span>Full Calendar</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Link>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs divide-y divide-slate-100 overflow-hidden">
            {sessions.filter((s) => s.status === 'scheduled').length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs">
                <Clock className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <span>No upcoming sessions scheduled for this week.</span>
              </div>
            ) : (
              sessions
                .filter((s) => s.status === 'scheduled')
                .slice(0, 5)
                .map((session) => (
                  <div key={session._id} className="p-4 sm:p-5 flex items-center justify-between hover:bg-slate-50 transition-colors">
                    <div className="flex items-center space-x-3.5">
                      <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center font-bold text-sm">
                        {session.client_id?.name ? session.client_id.name.charAt(0).toUpperCase() : 'C'}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm">{session.client_id?.name || 'Client'}</h4>
                        <div className="flex items-center space-x-3 text-xs text-slate-500 mt-0.5">
                          <span>
                            {new Date(session.start_time).toLocaleDateString('en-IN', {
                              weekday: 'short',
                              month: 'short',
                              day: 'numeric',
                            })}
                          </span>
                          <span>•</span>
                          <span>{new Date(session.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          <span>•</span>
                          <span className="font-semibold text-teal-700">{session.duration_minutes} min</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <a
                        href={session.meeting_link}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold transition-colors"
                      >
                        Join Call
                      </a>
                    </div>
                  </div>
                ))
            )}
          </div>
        </div>

        {/* Right 1 Col: Inquiries / Public Leads */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-base font-bold text-slate-900 flex items-center">
              <Mail className="w-4 h-4 text-teal-700 mr-2" />
              Public Leads ({leads.length})
            </h2>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 space-y-3">
            {leads.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No inquiries received yet.</p>
            ) : (
              leads.slice(0, 4).map((lead) => (
                <div key={lead._id} className="p-3 bg-slate-50 rounded-xl text-xs space-y-1.5 border border-slate-100">
                  <div className="flex justify-between items-start font-bold text-slate-900">
                    <span>{lead.name}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] bg-teal-100 text-teal-800 uppercase font-semibold">
                      {lead.status}
                    </span>
                  </div>
                  <p className="text-slate-600 line-clamp-2 italic">{lead.message}</p>
                  <div className="text-[11px] text-slate-400 flex justify-between pt-1">
                    <span>{lead.email}</span>
                    <span>{new Date(lead.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <UpgradeModal isOpen={isUpgradeOpen} onClose={() => setIsUpgradeOpen(false)} />
    </div>
  );
}
