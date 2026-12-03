import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Upload,
  Camera,
  FileText,
  Trash2,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  UserPlus,
  UserCheck,
  Loader2,
  X,
  RefreshCw,
} from 'lucide-react';
import { apiService, extractErrorMessage } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';

const ACCEPTED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/pdf'];
const MAX_SIZE_BYTES = 10 * 1024 * 1024;

function normalizeDateInput(val) {
  if (!val) return '';
  const str = String(val).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
  const d = new Date(str);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().split('T')[0];
}

async function compressImageIfNeeded(file) {
  if (!file || !file.type.startsWith('image/')) return file;
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const maxDim = 1600;
      let { width, height } = img;
      if (width <= maxDim && height <= maxDim && file.size <= 600 * 1024) {
        resolve(file);
        return;
      }
      if (width > height && width > maxDim) {
        height = Math.round((height * maxDim) / width);
        width = maxDim;
      } else if (height > maxDim) {
        width = Math.round((width * maxDim) / height);
        height = maxDim;
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file);
            return;
          }
          resolve(
            new File([blob], file.name.replace(/\.[^.]+$/, '.jpg'), {
              type: 'image/jpeg',
            })
          );
        },
        'image/jpeg',
        0.85
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
}

export default function ScannerPage() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState('');
  const [analysisResult, setAnalysisResult] = useState(null);
  const [editableRecords, setEditableRecords] = useState([]);
  const [existingChildren, setExistingChildren] = useState([]);
  const [savedIndices, setSavedIndices] = useState({});
  const [savingIndex, setSavingIndex] = useState(null);

  // Camera capture state
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);

  const { addToast } = useToast();

  useEffect(() => {
    apiService
      .listChildren()
      .then((res) => setExistingChildren(res.children || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      stopCameraStream();
    };
  }, [previewUrl]);

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  const handleFileSelect = (file) => {
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      addToast('Unsupported file type. Use JPG, PNG, WEBP, or PDF.', 'error');
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      addToast('File exceeds 10 MB limit.', 'error');
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(file.type.startsWith('image/') ? URL.createObjectURL(file) : '');
    setAnalysisResult(null);
    setEditableRecords([]);
    setSavedIndices({});
    setAnalysisError('');
  };

  const clearFile = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl('');
    setAnalysisResult(null);
    setEditableRecords([]);
    setSavedIndices({});
    setAnalysisError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const startCamera = async () => {
    setCameraError('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Camera capture is not supported in this browser.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setCameraOpen(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 100);
    } catch {
      setCameraError('Unable to access camera. Please check browser permissions or upload a file.');
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (blob) {
          const file = new File([blob], `register-capture-${Date.now()}.jpg`, {
            type: 'image/jpeg',
          });
          handleFileSelect(file);
          stopCameraStream();
          setCameraOpen(false);
        }
      },
      'image/jpeg',
      0.92
    );
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;
    try {
      setAnalyzing(true);
      setAnalysisError('');
      const optimizedFile = await compressImageIfNeeded(selectedFile);
      const res = await apiService.analyzeRecord(optimizedFile);
      setAnalysisResult(res);
      const mapped = (res.records || []).map((rec) => ({
        childName: rec.childName || '',
        dateOfBirth: normalizeDateInput(rec.dateOfBirth),
        age: rec.age || '',
        gender: ['Female', 'Male', 'Other'].includes(rec.gender) ? rec.gender : 'Unknown',
        measurementDate:
          normalizeDateInput(rec.measurementDate) || new Date().toISOString().split('T')[0],
        weightKg: rec.weightKg != null ? String(rec.weightKg) : '',
        heightCm: rec.heightCm != null ? String(rec.heightCm) : '',
        muacCm: rec.muacCm != null ? String(rec.muacCm) : '',
        bloodGroup: rec.bloodGroup || '',
        otherVisibleInfo: rec.otherVisibleInfo || '',
        uncertainFields: Array.isArray(rec.uncertainFields) ? rec.uncertainFields : [],
        mode: 'new', // 'new' or 'existing'
        selectedChildId: '',
        verifiedBy: 'Anganwadi Worker',
      }));
      setEditableRecords(mapped);
      setSavedIndices({});
      if (mapped.length === 0) {
        addToast('No child records were detected on this page.', 'info');
      } else {
        addToast(`Extracted ${mapped.length} record(s). Please verify before saving.`, 'success');
      }
    } catch (err) {
      const msg = extractErrorMessage(err, 'Failed to analyze document with Gemini.');
      setAnalysisError(msg);
      addToast(msg, 'error');
    } finally {
      setAnalyzing(false);
    }
  };

  const updateRecordField = (index, field, value) => {
    setEditableRecords((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
  };

  const handleSaveRecord = async (index, actionType) => {
    const rec = editableRecords[index];
    if (!rec) return;

    const hasMeasurement = rec.weightKg !== '' || rec.heightCm !== '' || rec.muacCm !== '';

    try {
      setSavingIndex(index);

      if (actionType === 'new') {
        if (!rec.childName.trim()) {
          addToast('Please enter a child name before creating a profile.', 'error');
          setSavingIndex(null);
          return;
        }
        const payload = {
          name: rec.childName.trim(),
          dateOfBirth: rec.dateOfBirth || null,
          ageDisplay: rec.age || '',
          gender: rec.gender,
          bloodGroup: rec.bloodGroup || '',
          notes: rec.otherVisibleInfo || '',
          initialMeasurement: hasMeasurement
            ? {
                measurementDate: rec.measurementDate || new Date().toISOString().split('T')[0],
                weightKg: rec.weightKg !== '' ? Number(rec.weightKg) : null,
                heightCm: rec.heightCm !== '' ? Number(rec.heightCm) : null,
                muacCm: rec.muacCm !== '' ? Number(rec.muacCm) : null,
                source: 'ai_scan',
                verifiedBy: rec.verifiedBy || 'Anganwadi Worker',
              }
            : null,
        };
        const created = await apiService.createChild(payload);
        setSavedIndices((prev) => ({
          ...prev,
          [index]: { childId: created.child._id, childName: created.child.name, type: 'new' },
        }));
        setExistingChildren((prev) => [created.child, ...prev]);
        addToast(`Created profile for ${created.child.name} and saved measurement.`, 'success');
      } else {
        if (!rec.selectedChildId) {
          addToast('Please select an existing child profile first.', 'error');
          setSavingIndex(null);
          return;
        }
        if (!hasMeasurement) {
          addToast('Enter at least one measurement (weight, height, or MUAC) to save.', 'error');
          setSavingIndex(null);
          return;
        }
        await apiService.addMeasurement(rec.selectedChildId, {
          measurementDate: rec.measurementDate || new Date().toISOString().split('T')[0],
          weightKg: rec.weightKg !== '' ? Number(rec.weightKg) : null,
          heightCm: rec.heightCm !== '' ? Number(rec.heightCm) : null,
          muacCm: rec.muacCm !== '' ? Number(rec.muacCm) : null,
          source: 'ai_scan',
          verifiedBy: rec.verifiedBy || 'Anganwadi Worker',
          notes: rec.otherVisibleInfo || '',
        });
        const matched = existingChildren.find((c) => c._id === rec.selectedChildId);
        setSavedIndices((prev) => ({
          ...prev,
          [index]: {
            childId: rec.selectedChildId,
            childName: matched?.name || 'Existing Child',
            type: 'existing',
          },
        }));
        addToast(`Saved verified measurement to ${matched?.name || 'existing profile'}.`, 'success');
      }
    } catch (err) {
      addToast(extractErrorMessage(err, 'Failed to save verified record.'), 'error');
    } finally {
      setSavingIndex(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          AI Record Scanner
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Upload or capture handwritten Anganwadi register pages. Gemini AI extracts the entries
          for your verification before anything is saved.
        </p>
      </div>

      {/* Upload / Capture Card */}
      <div className="bg-white rounded-2xl p-6 border border-stone-200/80 shadow-xs space-y-5">
        {!selectedFile && !cameraOpen && (
          <div className="border-2 border-dashed border-stone-300 rounded-2xl p-8 text-center bg-[#FAF9F6] hover:border-orange-400 transition-colors">
            <div className="w-14 h-14 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center mx-auto mb-4">
              <Upload className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Upload Handwritten Register Photo or PDF
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              Supports JPG, JPEG, PNG, WEBP, and PDF up to 10 MB. Uploaded files are processed in
              memory and not permanently stored.
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <label className="cursor-pointer inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-orange-500 hover:bg-orange-600 text-white shadow-xs transition-colors">
                <Upload className="w-4 h-4" />
                Choose File
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.pdf"
                  className="hidden"
                  onChange={(e) => handleFileSelect(e.target.files?.[0])}
                />
              </label>

              <button
                type="button"
                onClick={startCamera}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-white border border-stone-300 text-slate-700 hover:bg-stone-50 transition-colors"
              >
                <Camera className="w-4 h-4 text-emerald-700" />
                Capture with Camera
              </button>
            </div>

            {cameraError && (
              <p className="mt-3 text-xs text-red-600 font-medium">{cameraError}</p>
            )}
          </div>
        )}

        {/* Camera Viewfinder */}
        {cameraOpen && (
          <div className="rounded-2xl overflow-hidden bg-slate-900 p-4 space-y-4">
            <div className="flex items-center justify-between text-white">
              <span className="text-sm font-semibold">Camera Capture</span>
              <button
                onClick={() => {
                  stopCameraStream();
                  setCameraOpen(false);
                }}
                className="p-1.5 rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="w-full max-h-96 object-contain rounded-xl bg-black"
            />
            <div className="flex justify-center">
              <button
                onClick={capturePhoto}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm"
              >
                <Camera className="w-4 h-4" /> Take Photo
              </button>
            </div>
          </div>
        )}

        {/* Selected File Preview */}
        {selectedFile && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-[#FAF9F6] border border-stone-200">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {selectedFile.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • {selectedFile.type}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-white border border-stone-200 text-slate-700 hover:bg-stone-50">
                  <RefreshCw className="w-3.5 h-3.5" />
                  Replace
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,.pdf"
                    className="hidden"
                    onChange={(e) => handleFileSelect(e.target.files?.[0])}
                  />
                </label>

                <button
                  type="button"
                  onClick={clearFile}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-white border border-red-200 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove
                </button>
              </div>
            </div>

            {previewUrl && (
              <div className="rounded-xl overflow-hidden border border-stone-200 bg-stone-100 max-h-96 flex items-center justify-center">
                <img
                  src={previewUrl}
                  alt="Selected register preview"
                  className="max-h-96 object-contain"
                />
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-500">
                Gemini will extract child names, dates, weights, heights, and flag uncertain fields.
              </p>
              <button
                type="button"
                onClick={handleAnalyze}
                disabled={analyzing}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold bg-emerald-800 hover:bg-emerald-900 text-white shadow-sm transition-colors disabled:opacity-60"
              >
                {analyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Analyzing with Gemini...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Analyze with Gemini
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {analysisError && (
          <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-800 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">AI Analysis Unavailable</p>
              <p className="mt-0.5">{analysisError}</p>
            </div>
          </div>
        )}
      </div>

      {/* AI Verification Screen */}
      {analysisResult && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-amber-50 border border-amber-200 rounded-2xl p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-sm text-amber-950">
                <p className="font-bold">Worker Verification Required</p>
                <p className="text-xs text-amber-800 mt-0.5">
                  Review and correct every extracted record below. Nothing is saved automatically,
                  and similar names are never auto-merged.
                </p>
              </div>
            </div>
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white border border-amber-200 text-amber-900 self-start sm:self-center">
              Model: {analysisResult.model}
            </span>
          </div>

          {editableRecords.map((rec, idx) => {
            const savedInfo = savedIndices[idx];
            const isUncertain = (field) => rec.uncertainFields?.includes(field);

            return (
              <div
                key={idx}
                className={`bg-white rounded-2xl p-5 sm:p-6 border shadow-xs space-y-4 ${
                  savedInfo ? 'border-emerald-300 bg-emerald-50/20' : 'border-stone-200/80'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-100">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-lg bg-orange-100 text-orange-700 font-bold text-xs flex items-center justify-center">
                      #{idx + 1}
                    </span>
                    <h4 className="font-bold text-slate-900">
                      {rec.childName || 'Unnamed Record'}
                    </h4>
                  </div>

                  {rec.uncertainFields?.length > 0 && !savedInfo && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-amber-100 text-amber-800">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Uncertain: {rec.uncertainFields.join(', ')}
                    </span>
                  )}

                  {savedInfo && (
                    <Link
                      to={`/children/${savedInfo.childId}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Saved to {savedInfo.childName} — View Profile
                    </Link>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Child Name {isUncertain('childName') && <span className="text-amber-600">*Check</span>}
                    </label>
                    <input
                      type="text"
                      disabled={Boolean(savedInfo)}
                      value={rec.childName}
                      onChange={(e) => updateRecordField(idx, 'childName', e.target.value)}
                      className={`w-full px-3 py-2 rounded-xl border text-sm ${
                        isUncertain('childName')
                          ? 'border-amber-400 bg-amber-50/40'
                          : 'border-stone-200'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Date of Birth {isUncertain('dateOfBirth') && <span className="text-amber-600">*Check</span>}
                    </label>
                    <input
                      type="date"
                      disabled={Boolean(savedInfo)}
                      value={rec.dateOfBirth}
                      onChange={(e) => updateRecordField(idx, 'dateOfBirth', e.target.value)}
                      className={`w-full px-3 py-2 rounded-xl border text-sm ${
                        isUncertain('dateOfBirth')
                          ? 'border-amber-400 bg-amber-50/40'
                          : 'border-stone-200'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Age (as written)
                    </label>
                    <input
                      type="text"
                      disabled={Boolean(savedInfo)}
                      value={rec.age}
                      onChange={(e) => updateRecordField(idx, 'age', e.target.value)}
                      placeholder="e.g. 2 yrs 4 mos"
                      className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Gender
                    </label>
                    <select
                      disabled={Boolean(savedInfo)}
                      value={rec.gender}
                      onChange={(e) => updateRecordField(idx, 'gender', e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm bg-white"
                    >
                      <option value="Unknown">Unknown</option>
                      <option value="Female">Female</option>
                      <option value="Male">Male</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Measurement Date
                    </label>
                    <input
                      type="date"
                      disabled={Boolean(savedInfo)}
                      value={rec.measurementDate}
                      onChange={(e) => updateRecordField(idx, 'measurementDate', e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Weight (kg) {isUncertain('weightKg') && <span className="text-amber-600">*Check</span>}
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      disabled={Boolean(savedInfo)}
                      value={rec.weightKg}
                      onChange={(e) => updateRecordField(idx, 'weightKg', e.target.value)}
                      className={`w-full px-3 py-2 rounded-xl border text-sm ${
                        isUncertain('weightKg')
                          ? 'border-amber-400 bg-amber-50/40'
                          : 'border-stone-200'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Height (cm) {isUncertain('heightCm') && <span className="text-amber-600">*Check</span>}
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      disabled={Boolean(savedInfo)}
                      value={rec.heightCm}
                      onChange={(e) => updateRecordField(idx, 'heightCm', e.target.value)}
                      className={`w-full px-3 py-2 rounded-xl border text-sm ${
                        isUncertain('heightCm')
                          ? 'border-amber-400 bg-amber-50/40'
                          : 'border-stone-200'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      MUAC (cm)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      disabled={Boolean(savedInfo)}
                      value={rec.muacCm}
                      onChange={(e) => updateRecordField(idx, 'muacCm', e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Blood Group (optional)
                    </label>
                    <input
                      type="text"
                      disabled={Boolean(savedInfo)}
                      value={rec.bloodGroup}
                      onChange={(e) => updateRecordField(idx, 'bloodGroup', e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Other Visible Information / Notes
                    </label>
                    <input
                      type="text"
                      disabled={Boolean(savedInfo)}
                      value={rec.otherVisibleInfo}
                      onChange={(e) => updateRecordField(idx, 'otherVisibleInfo', e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
                    />
                  </div>
                </div>

                {!savedInfo && (
                  <div className="pt-3 border-t border-stone-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={rec.selectedChildId}
                        onChange={(e) => updateRecordField(idx, 'selectedChildId', e.target.value)}
                        className="px-3 py-2 rounded-xl border border-stone-200 text-sm bg-white min-w-[220px]"
                      >
                        <option value="">-- Select Existing Child Profile --</option>
                        {existingChildren.map((c) => (
                          <option key={c._id} value={c._id}>
                            {c.name} ({c.childCode})
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        disabled={savingIndex === idx || !rec.selectedChildId}
                        onClick={() => handleSaveRecord(idx, 'existing')}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold bg-emerald-800 hover:bg-emerald-900 text-white disabled:opacity-50 transition-colors"
                      >
                        <UserCheck className="w-4 h-4" />
                        Select Existing Child &amp; Save
                      </button>
                    </div>

                    <button
                      type="button"
                      disabled={savingIndex === idx}
                      onClick={() => handleSaveRecord(idx, 'new')}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold bg-orange-500 hover:bg-orange-600 text-white disabled:opacity-50 transition-colors"
                    >
                      <UserPlus className="w-4 h-4" />
                      Create New Child &amp; Save Measurement
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
