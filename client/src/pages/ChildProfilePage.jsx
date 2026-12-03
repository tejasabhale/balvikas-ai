import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Plus,
  Ruler,
  Scale,
  Utensils,
  AlertTriangle,
  CheckCircle2,
  Trash2,
  X,
  FileDown,
  Loader2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { apiService, extractErrorMessage } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import { downloadDietPlanPdf } from '../utils/downloadDietPlanPdf.jsx';

export default function ChildProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [child, setChild] = useState(null);
  const [measurements, setMeasurements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const [mForm, setMForm] = useState({
    measurementDate: new Date().toISOString().split('T')[0],
    weightKg: '',
    heightCm: '',
    muacCm: '',
    notes: '',
  });

  const loadProfile = async () => {
    try {
      setLoading(true);
      const data = await apiService.getChild(id);
      setChild(data.child);
      setMeasurements(data.measurements || []);
    } catch (err) {
      addToast(extractErrorMessage(err, 'Failed to load child profile.'), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, [id]);

  const handleAddMeasurement = async (e) => {
    e.preventDefault();
    if (mForm.weightKg === '' && mForm.heightCm === '' && mForm.muacCm === '') {
      addToast('Enter at least weight, height, or MUAC.', 'error');
      return;
    }

    try {
      setSubmitting(true);
      await apiService.addMeasurement(id, {
        measurementDate: mForm.measurementDate,
        weightKg: mForm.weightKg !== '' ? Number(mForm.weightKg) : null,
        heightCm: mForm.heightCm !== '' ? Number(mForm.heightCm) : null,
        muacCm: mForm.muacCm !== '' ? Number(mForm.muacCm) : null,
        notes: mForm.notes,
        source: 'manual',
      });
      addToast('New measurement added to history.', 'success');
      setModalOpen(false);
      setMForm({
        measurementDate: new Date().toISOString().split('T')[0],
        weightKg: '',
        heightCm: '',
        muacCm: '',
        notes: '',
      });
      loadProfile();
    } catch (err) {
      addToast(extractErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleFollowUp = async () => {
    if (!child) return;
    try {
      const updated = await apiService.updateChild(id, {
        followUpRequired: !child.followUpRequired,
      });
      setChild(updated.child);
      addToast(
        updated.child.followUpRequired
          ? 'Flagged for worker follow-up.'
          : 'Follow-up flag cleared.',
        'info'
      );
    } catch (err) {
      addToast(extractErrorMessage(err), 'error');
    }
  };

  const handleDeleteChild = async () => {
    if (!window.confirm(`Delete ${child?.name} and all their measurement records?`)) return;
    try {
      await apiService.deleteChild(id);
      addToast('Child profile deleted.', 'info');
      navigate('/children');
    } catch (err) {
      addToast(extractErrorMessage(err), 'error');
    }
  };

  const handleDownloadPdf = async () => {
    try {
      setDownloadingPdf(true);
      const { filename } = await downloadDietPlanPdf(id);
      addToast(`Downloaded ${filename}`, 'success');
    } catch (err) {
      addToast(extractErrorMessage(err, 'Failed to download Diet Plan PDF.'), 'error');
    } finally {
      setDownloadingPdf(false);
    }
  };

  const formatDate = (d) => {
    if (!d) return '—';
    const dt = new Date(d);
    if (Number.isNaN(dt.getTime())) return '—';
    return dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  if (loading) {
    return <div className="p-10 text-center text-sm text-slate-400">Loading profile...</div>;
  }

  if (!child) {
    return (
      <div className="p-10 text-center space-y-3">
        <p className="text-slate-700 font-semibold">Child profile not found.</p>
        <Link to="/children" className="text-sm text-orange-600 hover:underline">
          Back to Children
        </Link>
      </div>
    );
  }

  const chartData = measurements.map((m) => ({
    date: formatDate(m.measurementDate),
    weightKg: m.weightKg,
    heightCm: m.heightCm,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/children"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Children
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={toggleFollowUp}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
              child.followUpRequired
                ? 'bg-amber-50 border-amber-300 text-amber-800'
                : 'bg-white border-stone-200 text-slate-700 hover:bg-stone-50'
            }`}
          >
            {child.followUpRequired ? (
              <>
                <AlertTriangle className="w-4 h-4 text-amber-600" /> Follow-up Flagged
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-700" /> Mark for Follow-up
              </>
            )}
          </button>

          <Link
            to={`/children/${id}/nutrition`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-800 hover:bg-emerald-900 text-white"
          >
            <Utensils className="w-4 h-4" /> Nutrition Guidance
          </Link>

          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={downloadingPdf}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-white border border-stone-300 text-slate-800 hover:bg-stone-50 disabled:opacity-60"
          >
            {downloadingPdf ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-orange-500" /> Generating PDF...
              </>
            ) : (
              <>
                <FileDown className="w-4 h-4 text-orange-500" /> Download Diet Plan PDF
              </>
            )}
          </button>

          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-orange-500 hover:bg-orange-600 text-white"
          >
            <Plus className="w-4 h-4" /> Add Measurement
          </button>

          <button
            onClick={handleDeleteChild}
            className="p-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50"
            title="Delete child profile"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Child Header Card */}
      <div className="bg-white rounded-2xl p-6 border border-stone-200/80 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-2xl font-bold text-slate-900">{child.name}</h2>
              <span className="font-mono text-xs px-2.5 py-1 rounded-full bg-stone-100 text-slate-700">
                {child.childCode}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-slate-600 mt-2">
              <span>
                <strong>Age:</strong> {child.ageLabel}
              </span>
              <span>
                <strong>DOB:</strong> {formatDate(child.dateOfBirth)}
              </span>
              <span>
                <strong>Gender:</strong> {child.gender}
              </span>
              <span>
                <strong>Center:</strong> {child.centerId || 'AWC-01'}
              </span>
              {child.dietaryRestrictions && (
                <span>
                  <strong>Dietary Notes:</strong> {child.dietaryRestrictions}
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="px-4 py-3 rounded-xl bg-[#FAF9F6] border border-stone-200/70 text-center">
              <p className="text-[11px] font-semibold text-slate-500 uppercase">Weight</p>
              <p className="text-lg font-bold text-slate-900 mt-0.5">
                {child.latestWeightKg != null ? `${child.latestWeightKg} kg` : '—'}
              </p>
            </div>
            <div className="px-4 py-3 rounded-xl bg-[#FAF9F6] border border-stone-200/70 text-center">
              <p className="text-[11px] font-semibold text-slate-500 uppercase">Height</p>
              <p className="text-lg font-bold text-slate-900 mt-0.5">
                {child.latestHeightCm != null ? `${child.latestHeightCm} cm` : '—'}
              </p>
            </div>
            <div className="px-4 py-3 rounded-xl bg-[#FAF9F6] border border-stone-200/70 text-center">
              <p className="text-[11px] font-semibold text-slate-500 uppercase">MUAC</p>
              <p className="text-lg font-bold text-slate-900 mt-0.5">
                {child.latestMuacCm != null ? `${child.latestMuacCm} cm` : '—'}
              </p>
            </div>
          </div>
        </div>

        {child.followUpRequired && (
          <div className="mt-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              <strong>Follow-up Note:</strong>{' '}
              {child.followUpReason ||
                'Flagged for follow-up check. Consult a qualified health professional for any suspected growth concerns.'}
            </span>
          </div>
        )}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-5 border border-stone-200/80 shadow-xs">
          <div className="flex items-center gap-2 mb-4">
            <Scale className="w-5 h-5 text-orange-500" />
            <h3 className="text-base font-bold text-slate-900">Weight History (kg)</h3>
          </div>
          {chartData.some((d) => d.weightKg != null) ? (
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} domain={['auto', 'auto']} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="weightKg"
                    name="Weight (kg)"
                    stroke="#F97316"
                    strokeWidth={3}
                    dot={{ r: 4, fill: '#F97316' }}
                    connectNulls
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-60 flex items-center justify-center text-sm text-slate-400 bg-[#FAF9F6] rounded-xl">
              No weight history recorded yet.
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl p-5 border border-stone-200/80 shadow-xs">
          <div className="flex items-center gap-2 mb-4">
            <Ruler className="w-5 h-5 text-emerald-700" />
            <h3 className="text-base font-bold text-slate-900">Height History (cm)</h3>
          </div>
          {chartData.some((d) => d.heightCm != null) ? (
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} domain={['auto', 'auto']} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="heightCm"
                    name="Height (cm)"
                    stroke="#166534"
                    strokeWidth={3}
                    dot={{ r: 4, fill: '#166534' }}
                    connectNulls
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-60 flex items-center justify-center text-sm text-slate-400 bg-[#FAF9F6] rounded-xl">
              No height history recorded yet.
            </div>
          )}
        </div>
      </div>

      {/* Measurement History Table */}
      <div className="bg-white rounded-2xl border border-stone-200/80 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">
            Complete Measurement History ({measurements.length})
          </h3>
          <span className="text-xs text-slate-500">
            All historical entries are preserved chronologically
          </span>
        </div>

        {measurements.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No measurements recorded for this child yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#FAF9F6] text-xs uppercase text-slate-500 border-b border-stone-100">
                <tr>
                  <th className="px-5 py-3 font-semibold">Date</th>
                  <th className="px-5 py-3 font-semibold">Weight</th>
                  <th className="px-5 py-3 font-semibold">Height</th>
                  <th className="px-5 py-3 font-semibold">MUAC</th>
                  <th className="px-5 py-3 font-semibold">Source</th>
                  <th className="px-5 py-3 font-semibold">Verified By</th>
                  <th className="px-5 py-3 font-semibold">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {[...measurements].reverse().map((m) => (
                  <tr key={m._id} className="hover:bg-stone-50/70">
                    <td className="px-5 py-3.5 font-medium text-slate-900">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {formatDate(m.measurementDate)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-slate-800">
                      {m.weightKg != null ? `${m.weightKg} kg` : '—'}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-slate-800">
                      {m.heightCm != null ? `${m.heightCm} cm` : '—'}
                    </td>
                    <td className="px-5 py-3.5 text-slate-700">
                      {m.muacCm != null ? `${m.muacCm} cm` : '—'}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          m.source === 'ai_scan'
                            ? 'bg-orange-50 text-orange-700 border border-orange-200'
                            : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        }`}
                      >
                        {m.source === 'ai_scan' ? 'AI Scan' : 'Manual'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{m.verifiedBy || '—'}</td>
                    <td className="px-5 py-3.5 text-slate-500 text-xs">{m.notes || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Measurement Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">Add New Measurement</h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddMeasurement} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Measurement Date *
                </label>
                <input
                  type="date"
                  required
                  value={mForm.measurementDate}
                  onChange={(e) => setMForm({ ...mForm, measurementDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Weight (kg)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={mForm.weightKg}
                    onChange={(e) => setMForm({ ...mForm, weightKg: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Height (cm)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={mForm.heightCm}
                    onChange={(e) => setMForm({ ...mForm, heightCm: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    MUAC (cm)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={mForm.muacCm}
                    onChange={(e) => setMForm({ ...mForm, muacCm: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Notes (optional)
                </label>
                <input
                  type="text"
                  value={mForm.notes}
                  onChange={(e) => setMForm({ ...mForm, notes: e.target.value })}
                  placeholder="Monthly checkup"
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-stone-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl text-sm font-semibold bg-orange-500 hover:bg-orange-600 text-white disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : 'Save Measurement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
