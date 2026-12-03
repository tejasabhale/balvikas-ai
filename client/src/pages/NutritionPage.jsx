import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Utensils,
  Sparkles,
  Sun,
  Sunset,
  Coffee,
  Moon,
  ShieldCheck,
  Stethoscope,
  Loader2,
  ArrowLeft,
  FileDown,
} from 'lucide-react';
import { apiService, extractErrorMessage } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import { downloadDietPlanPdf } from '../utils/downloadDietPlanPdf.jsx';

export default function NutritionPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [childrenList, setChildrenList] = useState([]);
  const [selectedChildId, setSelectedChildId] = useState(id || '');
  const [childInfo, setChildInfo] = useState(null);
  const [plan, setPlan] = useState(null);
  const [dietaryRestrictions, setDietaryRestrictions] = useState('');
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  useEffect(() => {
    apiService
      .listChildren()
      .then((res) => {
        const list = res.children || [];
        setChildrenList(list);
        if (!id && list.length > 0) {
          setSelectedChildId(list[0]._id);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (id) setSelectedChildId(id);
  }, [id]);

  useEffect(() => {
    if (!selectedChildId) return;
    let active = true;
    setLoading(true);
    apiService
      .getNutrition(selectedChildId)
      .then((res) => {
        if (!active) return;
        setChildInfo(res.child);
        setPlan(res.nutritionPlan);
        setDietaryRestrictions(res.child?.dietaryRestrictions || '');
      })
      .catch((err) => {
        if (active) addToast(extractErrorMessage(err), 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedChildId]);

  const handleGenerate = async () => {
    if (!selectedChildId) return;
    try {
      setGenerating(true);
      const res = await apiService.generateNutrition(selectedChildId, {
        dietaryRestrictions,
      });
      setPlan(res.nutritionPlan);
      addToast('Age-appropriate Indian meal guidance generated.', 'success');
    } catch (err) {
      addToast(extractErrorMessage(err, 'Failed to generate nutrition guidance.'), 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleExportPdf = async () => {
    if (!selectedChildId) return;
    try {
      setDownloadingPdf(true);
      const { filename } = await downloadDietPlanPdf(selectedChildId);
      addToast(`Downloaded ${filename}`, 'success');
    } catch (err) {
      addToast(extractErrorMessage(err, 'Failed to download Diet Plan PDF.'), 'error');
    } finally {
      setDownloadingPdf(false);
    }
  };

  const mealSections = [
    { key: 'breakfast', title: 'Breakfast', icon: Sun, color: 'text-orange-600 bg-orange-50' },
    { key: 'lunch', title: 'Lunch', icon: Utensils, color: 'text-emerald-800 bg-emerald-50' },
    {
      key: 'eveningSnacks',
      title: 'Evening Snacks',
      icon: Coffee,
      color: 'text-amber-700 bg-amber-50',
    },
    { key: 'dinner', title: 'Dinner', icon: Moon, color: 'text-slate-700 bg-slate-100' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          {id && (
            <Link
              to={`/children/${id}`}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Child Profile
            </Link>
          )}
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Nutrition Guidance
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            General age-appropriate Indian food suggestions using locally available ingredients.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedChildId}
            onChange={(e) => {
              const nextId = e.target.value;
              setSelectedChildId(nextId);
              if (id && nextId) navigate(`/children/${nextId}/nutrition`);
            }}
            className="px-3.5 py-2.5 rounded-xl bg-white border border-stone-200 text-sm font-medium min-w-[220px]"
          >
            <option value="">-- Select a Child --</option>
            {childrenList.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name} ({c.ageLabel})
              </option>
            ))}
          </select>
        </div>
      </div>

      {!selectedChildId ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-stone-200/80">
          <p className="text-sm font-medium text-slate-700">
            Select or register a child to view or generate nutrition guidance.
          </p>
        </div>
      ) : (
        <>
          {/* Controls */}
          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-stone-200/80 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {childInfo?.name || 'Child'} — {childInfo?.ageInfo?.label || ''}
                </h3>
                <p className="text-xs text-slate-500">
                  Age Group: {childInfo?.ageInfo?.groupLabel || 'Young child'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleExportPdf}
                disabled={downloadingPdf || loading}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-800 hover:bg-emerald-900 text-white shadow-xs transition-colors disabled:opacity-60"
              >
                {downloadingPdf ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating PDF...
                  </>
                ) : (
                  <>
                    <FileDown className="w-4 h-4" />
                    Download Diet Plan PDF
                  </>
                )}
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={dietaryRestrictions}
                onChange={(e) => setDietaryRestrictions(e.target.value)}
                placeholder="Worker-recorded dietary restrictions (e.g. Vegetarian, no peanuts, lactose sensitive)"
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
              />
              <button
                type="button"
                onClick={handleGenerate}
                disabled={generating || loading}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-orange-500 hover:bg-orange-600 text-white shadow-xs disabled:opacity-60"
              >
                {generating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    {plan ? 'Regenerate Guidance' : 'Generate Meal Guidance'}
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Meal Plan */}
          {loading ? (
            <div className="p-10 text-center text-sm text-slate-400">Loading nutrition plan...</div>
          ) : plan ? (
            <div className="space-y-6">
              {plan.localFoodsHighlight?.length > 0 && (
                <div className="bg-white rounded-2xl p-5 border border-stone-200/80 shadow-xs">
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-2.5">
                    Locally Available Everyday Foods
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {plan.localFoodsHighlight.map((food, i) => (
                      <span
                        key={i}
                        className="px-3 py-1 rounded-full text-xs font-medium bg-[#FAF9F6] border border-stone-200 text-slate-700"
                      >
                        {food}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {mealSections.map(({ key, title, icon: Icon, color }) => {
                  const items = plan[key] || [];
                  return (
                    <div
                      key={key}
                      className="bg-white rounded-2xl p-5 border border-stone-200/80 shadow-xs space-y-3"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${color}`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <h4 className="text-base font-bold text-slate-900">{title}</h4>
                      </div>

                      <div className="space-y-3">
                        {items.map((item, idx) => (
                          <div
                            key={idx}
                            className="p-3.5 rounded-xl bg-[#FAF9F6] border border-stone-200/70"
                          >
                            <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                              {item.description}
                            </p>
                            {item.foods?.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 mt-2">
                                {item.foods.map((f, fIdx) => (
                                  <span
                                    key={fIdx}
                                    className="text-[11px] px-2 py-0.5 rounded-md bg-white border border-stone-200 text-slate-700"
                                  >
                                    {f}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-10 text-center border border-dashed border-stone-300 space-y-2">
              <Sunset className="w-9 h-9 text-orange-400 mx-auto" />
              <p className="text-sm font-semibold text-slate-800">
                No meal guidance generated yet for {childInfo?.name}
              </p>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Click &ldquo;Generate Meal Guidance&rdquo; above to create simple, locally available
                Indian food suggestions tailored to the child&apos;s age.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
