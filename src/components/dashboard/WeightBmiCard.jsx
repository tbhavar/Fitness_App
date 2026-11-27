import { useEffect, useState } from 'react';
import { Plus, Scale, Trash2 } from 'lucide-react';
import { calculateBMI, getBMICategory } from '../../utils/bmi';
import { formatTimeShort, toLocalDateTimeInputValue } from '../../utils/dateTime';
import { formatHeight } from '../../utils/units';

export default function WeightBmiCard({ dateKey, log, profile, onUpdateLog }) {
  const [weightInput, setWeightInput] = useState('');
  const [loggedAtInput, setLoggedAtInput] = useState(() => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    return `${dateKey}T${hh}:${mm}`;
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    setLoggedAtInput(`${dateKey}T${hh}:${mm}`);
  }, [dateKey]);

  const entries = [...(log?.weightEntries || [])].sort((a, b) =>
    (a.loggedAtISO || '').localeCompare(b.loggedAtISO || '')
  );
  const latestEntry = entries.length > 0 ? entries[entries.length - 1] : null;
  const bmi = latestEntry ? calculateBMI(latestEntry.weightKg, profile?.heightCm) : null;
  const bmiInfo = getBMICategory(bmi);

  // Gauge position (BMI 15 to 40 mapped to 0% - 100%)
  const gaugePercent =
    bmi != null ? Math.min(100, Math.max(0, ((bmi - 15) / (40 - 15)) * 100)) : 0;

  const handleAddWeight = async (e) => {
    e.preventDefault();
    const w = Number(weightInput);
    if (!w || w < 20 || w > 350) return;
    setSaving(true);
    try {
      const iso = loggedAtInput ? new Date(loggedAtInput).toISOString() : new Date().toISOString();
      const newEntry = {
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        weightKg: Number(w.toFixed(2)),
        loggedAtISO: iso,
      };
      await onUpdateLog(dateKey, (curr) => ({
        ...curr,
        weightEntries: [...(curr.weightEntries || []), newEntry],
      }));
      setWeightInput('');
      setLoggedAtInput(toLocalDateTimeInputValue(new Date()));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteEntry = async (id) => {
    await onUpdateLog(dateKey, (curr) => ({
      ...curr,
      weightEntries: (curr.weightEntries || []).filter((item) => item.id !== id),
    }));
  };

  return (
    <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col justify-between gap-4">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-base">Weight &amp; Daily BMI</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Height: {formatHeight(profile?.heightCm, profile?.preferredHeightUnit)} • Target:{' '}
                {profile?.targetWeightKg ? `${profile.targetWeightKg} kg` : '—'}
              </p>
            </div>
          </div>
          {latestEntry && (
            <span className="text-xl font-bold text-slate-900 dark:text-white">
              {latestEntry.weightKg} <span className="text-xs font-normal text-slate-400">kg</span>
            </span>
          )}
        </div>

        {/* BMI Display & Gauge */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Calculated BMI</p>
              <p className="text-2xl font-extrabold tracking-tight">
                {bmi != null ? bmi : '—'}
              </p>
            </div>
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold border ${bmiInfo.badgeBg}`}
            >
              {bmiInfo.label} {bmi != null ? `(${bmiInfo.range})` : ''}
            </span>
          </div>

          <div className="space-y-1">
            <div className="relative h-2.5 rounded-full overflow-hidden flex bg-slate-200 dark:bg-slate-800">
              <div className="w-[14%] bg-sky-400/80" title="Underweight < 18.5" />
              <div className="w-[26%] bg-emerald-400/80" title="Normal 18.5–24.9" />
              <div className="w-[20%] bg-amber-400/80" title="Overweight 25–29.9" />
              <div className="w-[40%] bg-rose-400/80" title="Obese ≥ 30" />
              {bmi != null && (
                <div
                  className="absolute top-0 bottom-0 w-1.5 bg-slate-900 dark:bg-white rounded-full shadow"
                  style={{ left: `calc(${gaugePercent}% - 3px)` }}
                />
              )}
            </div>
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>15</span>
              <span>18.5</span>
              <span>25</span>
              <span>30</span>
              <span>40+</span>
            </div>
          </div>
        </div>

        {/* Add Weight Form */}
        <form onSubmit={handleAddWeight} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
          <input
            type="number"
            step="0.1"
            min="20"
            max="350"
            required
            placeholder="Weight (kg)"
            value={weightInput}
            onChange={(e) => setWeightInput(e.target.value)}
            className="sm:col-span-4 px-3 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <input
            type="datetime-local"
            value={loggedAtInput}
            onChange={(e) => setLoggedAtInput(e.target.value)}
            className="sm:col-span-5 px-3 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <button
            type="submit"
            disabled={saving}
            className="sm:col-span-3 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold transition cursor-pointer disabled:opacity-50"
          >
            <Plus className="w-4 h-4" /> Log
          </button>
        </form>
      </div>

      {/* Logged entries for this day */}
      {entries.length > 0 ? (
        <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
          {entries.map((entry) => (
            <div
              key={entry.id}
              className="flex items-center justify-between text-xs px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800"
            >
              <div>
                <span className="font-semibold text-sm">{entry.weightKg} kg</span>
                <span className="ml-2 text-slate-400">{formatTimeShort(entry.loggedAtISO)}</span>
              </div>
              <button
                type="button"
                onClick={() => handleDeleteEntry(entry.id)}
                className="text-slate-400 hover:text-rose-500 transition cursor-pointer"
                title="Delete weight entry"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-slate-400 text-center py-2">
          No weight logged for this date yet.
        </p>
      )}
    </section>
  );
}
