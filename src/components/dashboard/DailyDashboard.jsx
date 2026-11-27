import { Calendar, CheckCircle2, ChevronLeft, ChevronRight, Circle } from 'lucide-react';
import { getLocalDateKey } from '../../utils/dateTime';
import { getPendingDailyCategories } from '../../utils/notifications';
import MealsCaloriesCard from './MealsCaloriesCard';
import SleepEnergyCard from './SleepEnergyCard';
import StepsWorkoutCard from './StepsWorkoutCard';
import WaterIntakeCard from './WaterIntakeCard';
import WeightBmiCard from './WeightBmiCard';

const FIVE_PILLARS = [
  'Weight',
  'Sleep & Energy',
  'Water intake',
  'Calorie / Meal intake',
  'Steps & Workout',
];

export default function DailyDashboard({
  selectedDate,
  onChangeDate,
  log,
  profile,
  frequentDishes,
  onUpdateLog,
}) {
  const todayKey = getLocalDateKey();
  const pending = getPendingDailyCategories(log);

  const shiftDate = (deltaDays) => {
    const [y, m, d] = selectedDate.split('-').map(Number);
    const dt = new Date(y, m - 1, d + deltaDays);
    onChangeDate(getLocalDateKey(dt));
  };

  return (
    <div className="space-y-6">
      {/* Date Bar & 5-Pillar Status */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => shiftDate(-1)}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            title="Previous day"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="relative flex items-center">
            <Calendar className="w-4 h-4 text-emerald-500 absolute left-3 pointer-events-none" />
            <input
              type="date"
              value={selectedDate}
              max={todayKey}
              onChange={(e) => e.target.value && onChangeDate(e.target.value)}
              className="pl-9 pr-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <button
            type="button"
            onClick={() => shiftDate(1)}
            disabled={selectedDate >= todayKey}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            title="Next day"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          {selectedDate !== todayKey && (
            <button
              type="button"
              onClick={() => onChangeDate(todayKey)}
              className="px-3 py-1.5 rounded-xl bg-emerald-500/15 text-emerald-500 text-xs font-semibold hover:bg-emerald-500/25 transition cursor-pointer"
            >
              Jump to Today
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {FIVE_PILLARS.map((pillar) => {
            const done = !pending.includes(pillar);
            return (
              <span
                key={pillar}
                className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full border ${
                  done
                    ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
                    : 'bg-slate-100 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                }`}
              >
                {done ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5" />}
                {pillar}
              </span>
            );
          })}
        </div>
      </div>

      {/* Main Logging Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <WeightBmiCard
          dateKey={selectedDate}
          log={log}
          profile={profile}
          onUpdateLog={onUpdateLog}
        />
        <SleepEnergyCard
          dateKey={selectedDate}
          log={log}
          profile={profile}
          onUpdateLog={onUpdateLog}
        />
        <WaterIntakeCard
          dateKey={selectedDate}
          log={log}
          profile={profile}
          onUpdateLog={onUpdateLog}
        />
        <MealsCaloriesCard
          dateKey={selectedDate}
          log={log}
          profile={profile}
          frequentDishes={frequentDishes}
          onUpdateLog={onUpdateLog}
        />
        <StepsWorkoutCard
          dateKey={selectedDate}
          log={log}
          profile={profile}
          onUpdateLog={onUpdateLog}
        />
      </div>
    </div>
  );
}
