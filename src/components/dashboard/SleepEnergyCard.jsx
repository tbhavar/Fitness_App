import { useEffect, useState } from 'react';
import { BatteryCharging, Moon, Save } from 'lucide-react';
import { calculateSleepDurationHours } from '../../utils/dateTime';

export default function SleepEnergyCard({ dateKey, log, profile, onUpdateLog }) {
  const [hours, setHours] = useState('');
  const [mins, setMins] = useState('');
  const [sleepQuality, setSleepQuality] = useState(null);
  const [energyLevel, setEnergyLevel] = useState(null);
  const [bedtime, setBedtime] = useState(profile?.sleepStartTime || '23:00');
  const [wakeup, setWakeup] = useState(profile?.sleepEndTime || '07:00');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (log?.sleepHours != null) {
      const h = Math.floor(log.sleepHours);
      const m = Math.round((log.sleepHours - h) * 60);
      setHours(String(h));
      setMins(String(m));
    } else {
      setHours('');
      setMins('');
    }
    setSleepQuality(log?.sleepQuality ?? null);
    setEnergyLevel(log?.energyLevel ?? null);
  }, [log, dateKey]);

  const applyFromTimes = () => {
    const dur = calculateSleepDurationHours(bedtime, wakeup);
    if (dur != null) {
      const h = Math.floor(dur);
      const m = Math.round((dur - h) * 60);
      setHours(String(h));
      setMins(String(m));
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const totalHours =
        hours !== '' || mins !== ''
          ? Number(((Number(hours) || 0) + (Number(mins) || 0) / 60).toFixed(2))
          : null;
      await onUpdateLog(dateKey, (curr) => ({
        ...curr,
        sleepHours: totalHours,
        sleepQuality,
        energyLevel,
      }));
    } finally {
      setSaving(false);
    }
  };

  const targetEnergy = profile?.targetEnergyLevel ?? 8;

  return (
    <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-indigo-500/15 text-indigo-400 flex items-center justify-center">
            <Moon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-base">Sleep &amp; Energy</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Energy goal: {targetEnergy}/10
            </p>
          </div>
        </div>
        {log?.sleepHours != null && (
          <span className="text-sm font-bold text-indigo-400">{log.sleepHours} hrs</span>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-4">
        {/* Duration */}
        <div className="space-y-2">
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400">
            Sleep Duration
          </label>
          <div className="grid grid-cols-2 gap-2">
            <div className="relative">
              <input
                type="number"
                min="0"
                max="24"
                placeholder="Hours"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">hrs</span>
            </div>
            <div className="relative">
              <input
                type="number"
                min="0"
                max="59"
                placeholder="Mins"
                value={mins}
                onChange={(e) => setMins(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">min</span>
            </div>
          </div>

          {/* Quick Bedtime -> Wakeup Calculator */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <input
              type="time"
              value={bedtime}
              onChange={(e) => setBedtime(e.target.value)}
              className="px-2 py-1 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs"
            />
            <span className="text-xs text-slate-400">to</span>
            <input
              type="time"
              value={wakeup}
              onChange={(e) => setWakeup(e.target.value)}
              className="px-2 py-1 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs"
            />
            <button
              type="button"
              onClick={applyFromTimes}
              className="text-xs px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 font-medium transition cursor-pointer"
            >
              Calc
            </button>
          </div>
        </div>

        {/* Sleep Quality (1-5) */}
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400">
            Sleep Quality (1–5)
          </label>
          <div className="grid grid-cols-5 gap-1.5">
            {[1, 2, 3, 4, 5].map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setSleepQuality(q)}
                className={`py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                  sleepQuality === q
                    ? 'bg-indigo-500 text-white border-indigo-500'
                    : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-indigo-400'
                }`}
              >
                {q} ★
              </button>
            ))}
          </div>
        </div>

        {/* Energy Level (1-10) */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <BatteryCharging className="w-3.5 h-3.5 text-emerald-500" /> Energy Level (1–10)
            </span>
            <span className="font-bold text-emerald-500">
              {energyLevel != null ? `${energyLevel}/10` : 'Not set'}
            </span>
          </div>
          <div className="grid grid-cols-10 gap-1">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setEnergyLevel(lvl)}
                className={`py-1.5 rounded-md text-xs font-semibold border transition cursor-pointer ${
                  energyLevel === lvl
                    ? 'bg-emerald-500 text-white border-emerald-500'
                    : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-emerald-400'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-semibold transition cursor-pointer disabled:opacity-50"
        >
          <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Sleep & Energy'}
        </button>
      </form>
    </section>
  );
}
