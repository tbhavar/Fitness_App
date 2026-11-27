import { useMemo, useRef, useState } from 'react';
import { Camera, CheckCircle2, Lock, SlidersHorizontal, Trash2, Upload } from 'lucide-react';
import { calculateBMI } from '../utils/bmi';
import { formatMonthLabel, getLocalMonthKey } from '../utils/dateTime';
import { compressTransformationImage } from '../utils/imageCompression';

export default function TransformationVault({
  photos = [],
  sortedDailyLogs = [],
  profile,
  onSavePhoto,
  onDeletePhoto,
}) {
  const currentMonth = getLocalMonthKey();
  const currentMonthPhoto = photos.find((p) => p.month === currentMonth) || null;
  const fileInputRef = useRef(null);

  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [leftIdx, setLeftIdx] = useState(0);
  const [rightIdx, setRightIdx] = useState(Math.max(0, photos.length - 1));
  const [sliderPos, setSliderPos] = useState(50);

  // Latest logged weight across user's logs
  const latestWeightKg = useMemo(() => {
    for (let i = sortedDailyLogs.length - 1; i >= 0; i -= 1) {
      const entries = sortedDailyLogs[i].weightEntries || [];
      if (entries.length > 0) {
        return entries[entries.length - 1].weightKg;
      }
    }
    return profile?.startingWeightKg ?? null;
  }, [sortedDailyLogs, profile]);

  const latestBmi = latestWeightKg ? calculateBMI(latestWeightKg, profile?.heightCm) : null;

  const handleFileSelected = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setErrorMsg('');
    setUploading(true);
    try {
      const { dataUrl } = await compressTransformationImage(file);
      await onSavePhoto(currentMonth, {
        imageBase64: dataUrl,
        weightKgAtUpload: latestWeightKg ?? null,
        bmiAtUpload: latestBmi ?? null,
      });
    } catch (err) {
      setErrorMsg(err.message || 'Failed to compress and upload photo.');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteCurrent = async () => {
    if (!currentMonthPhoto) return;
    await onDeletePhoto(currentMonth);
  };

  const safeLeftIdx = Math.min(leftIdx, Math.max(0, photos.length - 1));
  const safeRightIdx = Math.min(rightIdx, Math.max(0, photos.length - 1));
  const leftPhoto = photos[safeLeftIdx];
  const rightPhoto = photos[safeRightIdx];

  return (
    <div className="space-y-6">
      {/* Current Month Upload / Lock Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Monthly Transformation Vault</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                1 photo per calendar month • Compressed client-side (&lt; 250 KB)
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
            Current Month: {formatMonthLabel(currentMonth)}
          </span>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelected}
          className="hidden"
        />

        {currentMonthPhoto ? (
          <div className="grid sm:grid-cols-12 gap-5 items-center p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            <div className="sm:col-span-4">
              <img
                src={currentMonthPhoto.imageBase64}
                alt={`Transformation ${currentMonth}`}
                className="w-full h-56 object-cover rounded-xl border border-slate-200 dark:border-slate-800"
              />
            </div>
            <div className="sm:col-span-8 space-y-3">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-500">
                <CheckCircle2 className="w-3.5 h-3.5" /> {formatMonthLabel(currentMonth)} Photo Logged
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Weight at upload:{' '}
                <span className="font-bold">
                  {currentMonthPhoto.weightKgAtUpload != null
                    ? `${currentMonthPhoto.weightKgAtUpload} kg`
                    : '—'}
                </span>{' '}
                • BMI:{' '}
                <span className="font-bold">
                  {currentMonthPhoto.bmiAtUpload != null ? currentMonthPhoto.bmiAtUpload : '—'}
                </span>
              </p>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Lock className="w-3.5 h-3.5" />
                <span>
                  1-photo-per-month limit reached. Next upload unlocks next month, or replace/delete
                  this month&apos;s photo if uploaded by mistake.
                </span>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" /> {uploading ? 'Compressing...' : 'Replace This Month'}
                </button>
                <button
                  type="button"
                  onClick={handleDeleteCurrent}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-500/30 text-rose-500 text-xs font-semibold hover:bg-rose-500/10 transition cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete Photo
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div
            onClick={() => !uploading && fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-emerald-500 rounded-2xl p-8 text-center cursor-pointer transition bg-slate-50/50 dark:bg-slate-950/50 space-y-2"
          >
            <Upload className="w-8 h-8 text-emerald-500 mx-auto" />
            <p className="text-sm font-semibold">
              {uploading
                ? 'Compressing photo (< 250 KB)...'
                : `Upload ${formatMonthLabel(currentMonth)} Transformation Photo`}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Automatically resized to max 800px width and compressed for zero-cost Firestore storage.
            </p>
          </div>
        )}

        {errorMsg && (
          <p className="text-sm text-rose-500 bg-rose-500/10 border border-rose-500/30 rounded-xl px-4 py-2.5">
            {errorMsg}
          </p>
        )}
      </div>

      {/* Side-by-Side Comparison Slider (when 2+ photos exist) */}
      {photos.length >= 2 && leftPhoto && rightPhoto && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-5 h-5 text-emerald-500" />
              <h3 className="font-bold text-base">Before &amp; After Comparison</h3>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <select
                value={safeLeftIdx}
                onChange={(e) => setLeftIdx(Number(e.target.value))}
                className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700"
              >
                {photos.map((p, idx) => (
                  <option key={p.month} value={idx}>
                    {formatMonthLabel(p.month)}
                  </option>
                ))}
              </select>
              <span className="text-slate-400">vs</span>
              <select
                value={safeRightIdx}
                onChange={(e) => setRightIdx(Number(e.target.value))}
                className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700"
              >
                {photos.map((p, idx) => (
                  <option key={p.month} value={idx}>
                    {formatMonthLabel(p.month)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="relative w-full max-w-lg mx-auto h-80 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 select-none">
            <img
              src={rightPhoto.imageBase64}
              alt={rightPhoto.month}
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
            >
              <img
                src={leftPhoto.imageBase64}
                alt={leftPhoto.month}
                className="w-full h-full object-cover"
              />
            </div>
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-white shadow"
              style={{ left: `${sliderPos}%` }}
            />
            <span className="absolute top-3 left-3 text-[11px] font-semibold px-2 py-1 rounded bg-black/60 text-white">
              {formatMonthLabel(leftPhoto.month)}
              {leftPhoto.weightKgAtUpload != null ? ` • ${leftPhoto.weightKgAtUpload} kg` : ''}
            </span>
            <span className="absolute top-3 right-3 text-[11px] font-semibold px-2 py-1 rounded bg-black/60 text-white">
              {formatMonthLabel(rightPhoto.month)}
              {rightPhoto.weightKgAtUpload != null ? ` • ${rightPhoto.weightKgAtUpload} kg` : ''}
            </span>
          </div>

          <div className="max-w-lg mx-auto">
            <input
              type="range"
              min="0"
              max="100"
              value={sliderPos}
              onChange={(e) => setSliderPos(Number(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer"
            />
          </div>
        </div>
      )}

      {/* Chronological Monthly Timeline */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
        <h3 className="font-bold text-base">Monthly Timeline</h3>
        {photos.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {photos.map((p) => (
              <div
                key={p.month}
                className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
              >
                <img
                  src={p.imageBase64}
                  alt={p.month}
                  className="w-full h-52 object-cover"
                />
                <div className="p-3 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-sm">{formatMonthLabel(p.month)}</p>
                    <p className="text-slate-400">
                      {p.weightKgAtUpload != null ? `${p.weightKgAtUpload} kg` : 'Weight —'} •{' '}
                      {p.bmiAtUpload != null ? `BMI ${p.bmiAtUpload}` : 'BMI —'}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-400 text-center py-8">
            No transformation photos uploaded yet. Upload your first monthly photo above to start your timeline.
          </p>
        )}
      </div>
    </div>
  );
}
