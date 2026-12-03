import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Activity,
  AlertTriangle,
  ScanLine,
  ArrowRight,
  Sparkles,
  Calendar,
  FileCheck2,
  Database,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { apiService, extractErrorMessage } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [error, setError] = useState('');
  const { addToast } = useToast();

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await apiService.getDashboard();
      setStats(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load dashboard statistics.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleSeedDemo = async () => {
    try {
      setSeeding(true);
      const res = await apiService.seedDemo();
      addToast(res.message, res.seeded ? 'success' : 'info');
      await loadDashboard();
    } catch (err) {
      addToast(extractErrorMessage(err), 'error');
    } finally {
      setSeeding(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Anganwadi Dashboard
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Monitor child growth records, AI register scans, and follow-up priorities.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleSeedDemo}
            disabled={seeding}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-white border border-stone-200 text-slate-700 hover:bg-stone-50 shadow-xs transition-colors disabled:opacity-50"
          >
            <Database className="w-4 h-4 text-emerald-700" />
            {seeding ? 'Loading Demo...' : 'Load Fictional Demo Data'}
          </button>

          <Link
            to="/scanner"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-orange-500 hover:bg-orange-600 text-white shadow-sm transition-colors"
          >
            <ScanLine className="w-4 h-4" />
            Scan Handwritten Register
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl bg-red-50 border border-red-200 p-4 text-sm text-red-800">
          <p className="font-semibold">Unable to connect to backend or database</p>
          <p className="mt-1">{error}</p>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-stone-200/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Registered Children</span>
            <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-bold text-slate-900 mt-3">
            {loading ? '—' : stats?.totalChildren ?? 0}
          </p>
          <Link
            to="/children"
            className="inline-flex items-center gap-1 text-xs font-medium text-orange-600 hover:text-orange-700 mt-2"
          >
            View all profiles <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-stone-200/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Total Measurements</span>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center">
              <Activity className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-bold text-slate-900 mt-3">
            {loading ? '—' : stats?.totalMeasurements ?? 0}
          </p>
          <p className="text-xs text-slate-500 mt-2">Historical weight, height &amp; MUAC logs</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-stone-200/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Requiring Follow-up</span>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-bold text-slate-900 mt-3">
            {loading ? '—' : stats?.followUpCount ?? 0}
          </p>
          <p className="text-xs text-slate-500 mt-2">Flagged by Anganwadi worker for check-in</p>
        </div>
      </div>

      {/* Main Grid: Chart + Recent AI Uploads */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl p-5 sm:p-6 border border-stone-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Growth Monitoring Overview</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Monthly measurements recorded (Manual vs. Verified AI Scans)
              </p>
            </div>
          </div>

          {loading ? (
            <div className="h-64 flex items-center justify-center text-sm text-slate-400">
              Loading chart...
            </div>
          ) : stats?.growthOverview?.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.growthOverview}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #E7E5E4',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="aiScans" name="AI Verified Scans" fill="#F97316" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="manual" name="Manual Entries" fill="#166534" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-center px-4 bg-[#FAF9F6] rounded-xl border border-dashed border-stone-200">
              <Sparkles className="w-8 h-8 text-orange-400 mb-2" />
              <p className="text-sm font-medium text-slate-700">No measurements recorded yet</p>
              <p className="text-xs text-slate-500 mt-1 max-w-sm">
                Scan a handwritten register page or load the fictional demo dataset to see monthly
                growth monitoring trends.
              </p>
            </div>
          )}
        </div>

        {/* Recent AI Uploads */}
        <div className="bg-white rounded-2xl p-5 sm:p-6 border border-stone-200/80 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-900">Recent AI Scans</h3>
            <Link to="/scanner" className="text-xs font-semibold text-orange-600 hover:underline">
              New Scan
            </Link>
          </div>

          {loading ? (
            <div className="flex-1 flex items-center justify-center text-sm text-slate-400">
              Loading...
            </div>
          ) : stats?.recentUploads?.length > 0 ? (
            <div className="space-y-3">
              {stats.recentUploads.map((item) => (
                <Link
                  key={item._id}
                  to={`/children/${item.childId}`}
                  className="block p-3 rounded-xl bg-[#FAF9F6] hover:bg-orange-50/60 border border-stone-200/70 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-800">{item.childName}</span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-orange-100 text-orange-700">
                      <FileCheck2 className="w-3 h-3" /> Verified
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500 mt-1.5">
                    <span>{item.childCode}</span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> {formatDate(item.measurementDate)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-8 bg-[#FAF9F6] rounded-xl border border-dashed border-stone-200 px-4">
              <ScanLine className="w-7 h-7 text-slate-400 mb-2" />
              <p className="text-sm font-medium text-slate-700">No AI scans yet</p>
              <p className="text-xs text-slate-500 mt-1">
                Upload a register photo or PDF to extract and verify records.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Recent Measurements Table */}
      <div className="bg-white rounded-2xl border border-stone-200/80 shadow-xs overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-stone-100 flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">Recent Measurements</h3>
          <Link to="/children" className="text-xs font-semibold text-emerald-800 hover:underline">
            Manage Children
          </Link>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-400">Loading measurements...</div>
        ) : stats?.recentMeasurements?.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#FAF9F6] text-xs uppercase text-slate-500 border-b border-stone-100">
                <tr>
                  <th className="px-5 py-3 font-semibold">Child</th>
                  <th className="px-5 py-3 font-semibold">Age</th>
                  <th className="px-5 py-3 font-semibold">Date</th>
                  <th className="px-5 py-3 font-semibold">Weight</th>
                  <th className="px-5 py-3 font-semibold">Height</th>
                  <th className="px-5 py-3 font-semibold">Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {stats.recentMeasurements.map((m) => (
                  <tr key={m._id} className="hover:bg-stone-50/70">
                    <td className="px-5 py-3.5">
                      <Link
                        to={`/children/${m.childId}`}
                        className="font-semibold text-slate-900 hover:text-orange-600"
                      >
                        {m.childName}
                      </Link>
                      <div className="text-xs text-slate-500">{m.childCode}</div>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{m.ageLabel}</td>
                    <td className="px-5 py-3.5 text-slate-600">{formatDate(m.measurementDate)}</td>
                    <td className="px-5 py-3.5 font-medium text-slate-800">
                      {m.weightKg != null ? `${m.weightKg} kg` : '—'}
                    </td>
                    <td className="px-5 py-3.5 font-medium text-slate-800">
                      {m.heightCm != null ? `${m.heightCm} cm` : '—'}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          m.source === 'ai_scan'
                            ? 'bg-orange-50 text-orange-700 border border-orange-200'
                            : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        }`}
                      >
                        {m.source === 'ai_scan' ? 'AI Scan' : 'Manual'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-8 text-center text-sm text-slate-500">
            No measurements recorded yet.
          </div>
        )}
      </div>
    </div>
  );
}
