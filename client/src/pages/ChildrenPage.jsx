import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  UserPlus,
  Users,
  ArrowRight,
  Utensils,
  X,
  AlertTriangle,
} from 'lucide-react';
import { apiService, extractErrorMessage } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';

export default function ChildrenPage() {
  const [children, setChildren] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    name: '',
    dateOfBirth: '',
    gender: 'Female',
    centerId: 'AWC-01',
    bloodGroup: '',
    dietaryRestrictions: '',
    followUpRequired: false,
    weightKg: '',
    heightCm: '',
    muacCm: '',
    measurementDate: new Date().toISOString().split('T')[0],
  });

  const { addToast } = useToast();

  const fetchChildren = async (query = '') => {
    try {
      setLoading(true);
      const data = await apiService.listChildren(query);
      setChildren(data.children || []);
    } catch (err) {
      addToast(extractErrorMessage(err, 'Failed to load children.'), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchChildren(search);
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      addToast('Child name is required.', 'error');
      return;
    }

    try {
      setSubmitting(true);
      const hasInitial = form.weightKg !== '' || form.heightCm !== '' || form.muacCm !== '';
      await apiService.createChild({
        name: form.name.trim(),
        dateOfBirth: form.dateOfBirth || null,
        gender: form.gender,
        centerId: form.centerId,
        bloodGroup: form.bloodGroup,
        dietaryRestrictions: form.dietaryRestrictions,
        followUpRequired: form.followUpRequired,
        initialMeasurement: hasInitial
          ? {
              measurementDate: form.measurementDate || new Date().toISOString().split('T')[0],
              weightKg: form.weightKg !== '' ? Number(form.weightKg) : null,
              heightCm: form.heightCm !== '' ? Number(form.heightCm) : null,
              muacCm: form.muacCm !== '' ? Number(form.muacCm) : null,
              source: 'manual',
            }
          : null,
      });
      addToast('Child profile created successfully.', 'success');
      setModalOpen(false);
      setForm({
        name: '',
        dateOfBirth: '',
        gender: 'Female',
        centerId: 'AWC-01',
        bloodGroup: '',
        dietaryRestrictions: '',
        followUpRequired: false,
        weightKg: '',
        heightCm: '',
        muacCm: '',
        measurementDate: new Date().toISOString().split('T')[0],
      });
      fetchChildren(search);
    } catch (err) {
      addToast(extractErrorMessage(err, 'Failed to create child.'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (d) => {
    if (!d) return '—';
    const dt = new Date(d);
    if (Number.isNaN(dt.getTime())) return '—';
    return dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Children Directory
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Search registered children, inspect latest measurements, or add a child manually.
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-orange-500 hover:bg-orange-600 text-white shadow-sm transition-colors self-start sm:self-auto"
        >
          <UserPlus className="w-4 h-4" />
          Add Child Manually
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by child name, unique ID (e.g. PS-...), or Anganwadi center..."
          className="w-full pl-11 pr-4 py-3 rounded-2xl bg-white border border-stone-200 text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-orange-400"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-stone-200/80 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-400">Loading children...</div>
        ) : children.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <Users className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-base font-semibold text-slate-700">No children found</p>
            <p className="text-xs text-slate-500">
              {search
                ? 'Try a different search query.'
                : 'Add a child manually or scan a handwritten register page.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#FAF9F6] text-xs uppercase text-slate-500 border-b border-stone-100">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Unique ID</th>
                  <th className="px-5 py-3.5 font-semibold">Name</th>
                  <th className="px-5 py-3.5 font-semibold">DOB</th>
                  <th className="px-5 py-3.5 font-semibold">Gender</th>
                  <th className="px-5 py-3.5 font-semibold">Age</th>
                  <th className="px-5 py-3.5 font-semibold">Latest Weight</th>
                  <th className="px-5 py-3.5 font-semibold">Latest Height</th>
                  <th className="px-5 py-3.5 font-semibold">Last Measured</th>
                  <th className="px-5 py-3.5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {children.map((child) => (
                  <tr key={child._id} className="hover:bg-stone-50/70">
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-600">
                      {child.childCode}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <Link
                          to={`/children/${child._id}`}
                          className="font-semibold text-slate-900 hover:text-orange-600"
                        >
                          {child.name}
                        </Link>
                        {child.followUpRequired && (
                          <span
                            title="Follow-up required"
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-100 text-amber-800"
                          >
                            <AlertTriangle className="w-3 h-3" /> Follow-up
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{formatDate(child.dateOfBirth)}</td>
                    <td className="px-5 py-3.5 text-slate-600">{child.gender}</td>
                    <td className="px-5 py-3.5 text-slate-700 font-medium">{child.ageLabel}</td>
                    <td className="px-5 py-3.5 text-slate-800 font-medium">
                      {child.latestWeightKg != null ? `${child.latestWeightKg} kg` : '—'}
                    </td>
                    <td className="px-5 py-3.5 text-slate-800 font-medium">
                      {child.latestHeightCm != null ? `${child.latestHeightCm} cm` : '—'}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">
                      {formatDate(child.lastMeasurementDate)}
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          to={`/children/${child._id}/nutrition`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                        >
                          <Utensils className="w-3.5 h-3.5" /> Nutrition
                        </Link>
                        <Link
                          to={`/children/${child._id}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-orange-50 text-orange-600 hover:bg-orange-100"
                        >
                          Profile <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Child Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto space-y-5">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">Register New Child</h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Child Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
                    placeholder="e.g. Ananya Kulkarni"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    value={form.dateOfBirth}
                    onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Gender</label>
                  <select
                    value={form.gender}
                    onChange={(e) => setForm({ ...form, gender: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm bg-white"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other</option>
                    <option value="Unknown">Unknown</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Anganwadi Center ID
                  </label>
                  <input
                    type="text"
                    value={form.centerId}
                    onChange={(e) => setForm({ ...form, centerId: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Dietary Restrictions (optional)
                  </label>
                  <input
                    type="text"
                    value={form.dietaryRestrictions}
                    onChange={(e) => setForm({ ...form, dietaryRestrictions: e.target.value })}
                    placeholder="e.g. Vegetarian, no peanuts"
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-stone-100">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                  Initial Measurement (Optional)
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs text-slate-600 mb-1">Date</label>
                    <input
                      type="date"
                      value={form.measurementDate}
                      onChange={(e) => setForm({ ...form, measurementDate: e.target.value })}
                      className="w-full px-2.5 py-2 rounded-xl border border-stone-200 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-600 mb-1">Weight (kg)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={form.weightKg}
                      onChange={(e) => setForm({ ...form, weightKg: e.target.value })}
                      className="w-full px-2.5 py-2 rounded-xl border border-stone-200 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-600 mb-1">Height (cm)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={form.heightCm}
                      onChange={(e) => setForm({ ...form, heightCm: e.target.value })}
                      className="w-full px-2.5 py-2 rounded-xl border border-stone-200 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-600 mb-1">MUAC (cm)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={form.muacCm}
                      onChange={(e) => setForm({ ...form, muacCm: e.target.value })}
                      className="w-full px-2.5 py-2 rounded-xl border border-stone-200 text-xs"
                    />
                  </div>
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm text-slate-700 pt-2">
                <input
                  type="checkbox"
                  checked={form.followUpRequired}
                  onChange={(e) => setForm({ ...form, followUpRequired: e.target.checked })}
                  className="rounded border-stone-300 text-orange-500"
                />
                Flag for worker follow-up
              </label>

              <div className="flex justify-end gap-3 pt-3 border-t border-stone-100">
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
                  {submitting ? 'Saving...' : 'Save Child Profile'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
