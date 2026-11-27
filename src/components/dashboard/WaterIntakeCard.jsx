import { useState } from 'react';
import { Droplets, Plus, RotateCcw } from 'lucide-react';

export default function WaterIntakeCard({ dateKey, log, profile, onUpdateLog }) {
  const [customMl, setCustomMl] = useState('');
  const currentMl = log?.waterIntakeMl || 0;
  const targetMl = profile?.targetWaterMl || 3000;
  const pct = Math.min(100, Math.round((currentMl / targetMl) * 100));

  const addWater = async (deltaMl) => {
    await onUpdateLog(dateKey, (curr) => ({
      ...curr,
      waterIntakeMl: Math.max(0, (curr.waterIntakeMl || 0) + deltaMl),
    }));
  };

  const handleCustomSubmit = async (e) => {
    e.preventDefault();
    const val = Number(customMl);
    if (!val || val <= 0) return;
    await addWater(val);
    setCustomMl('');
  };

  return (
    <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col justify-between gap-4">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-sky-500/15 text-sky-400 flex items-center justify-center">
              <Droplets className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-base">Water Intake</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Goal: {(targetMl / 1000).toFixed(1)} L ({targetMl} ml)
              </p>
            </div>
          </div>
          <div className="text-right">
            <span className="text-xl font-bold text-sky-400">{currentMl}</span>
            <span className="text-xs text-slate-400 ml-1">ml</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5">
          <div className="h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-sky-500 to-cyan-400 rounded-full transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>{pct}% of daily goal</span>
            <span>{Math.max(0, targetMl - currentMl)} ml remaining</span>
          </div>
        </div>

        {/* Quick Add Buttons */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: '+250 ml', ml: 250 },
            { label: '+500 ml', ml: 500 },
            { label: '+1 L', ml: 1000 },
          ].map((btn) => (
            <button
              key={btn.ml}
              type="button"
              onClick={() => addWater(btn.ml)}
              className="py-2.5 px-2 rounded-xl bg-sky-500/10 hover:bg-sky-500/20 text-sky-500 dark:text-sky-400 border border-sky-500/20 text-xs font-semibold transition cursor-pointer"
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Custom ml input + reset */}
      <form onSubmit={handleCustomSubmit} className="flex gap-2">
        <input
          type="number"
          min="1"
          max="5000"
          placeholder="Custom ml"
          value={customMl}
          onChange={(e) => setCustomMl(e.target.value)}
          className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-sm font-semibold transition cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add
        </button>
        {currentMl > 0 && (
          <button
            type="button"
            onClick={() => addWater(-250)}
            title="Subtract 250 ml"
            className="px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-400 hover:text-rose-500 transition cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        )}
      </form>
    </section>
  );
}
