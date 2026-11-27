import { useEffect, useState } from 'react';
import { Dumbbell, Footprints, Plus, Save, Trash2 } from 'lucide-react';

const EXERCISE_PRESETS = [
  'Push-ups',
  'Squats',
  'Skipping',
  'Weight Training',
  'Plank',
  'Pull-ups',
  'Running',
  'Custom',
];

export default function StepsWorkoutCard({ dateKey, log, profile, onUpdateLog }) {
  const [stepsInput, setStepsInput] = useState(log?.steps ? String(log.steps) : '');
  const [exerciseChoice, setExerciseChoice] = useState('Push-ups');
  const [customExercise, setCustomExercise] = useState('');
  const [sets, setSets] = useState('');
  const [repsOrCount, setRepsOrCount] = useState('');
  const [durationMins, setDurationMins] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [savingSteps, setSavingSteps] = useState(false);
  const [savingWorkout, setSavingWorkout] = useState(false);

  useEffect(() => {
    setStepsInput(log?.steps ? String(log.steps) : '');
  }, [log?.steps, dateKey]);

  const targetSteps = profile?.targetSteps || 8000;
  const currentSteps = log?.steps || 0;
  const stepsPct = Math.min(100, Math.round((currentSteps / targetSteps) * 100));
  const workouts = log?.workouts || [];

  const handleSaveSteps = async (e) => {
    e.preventDefault();
    setSavingSteps(true);
    try {
      await onUpdateLog(dateKey, (curr) => ({
        ...curr,
        steps: Math.max(0, Number(stepsInput) || 0),
      }));
    } finally {
      setSavingSteps(false);
    }
  };

  const handleAddWorkout = async (e) => {
    e.preventDefault();
    const exerciseName =
      exerciseChoice === 'Custom' ? customExercise.trim() : exerciseChoice;
    if (!exerciseName) return;

    setSavingWorkout(true);
    try {
      const entry = {
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        exerciseName,
        sets: sets !== '' ? Number(sets) : null,
        repsOrCount: repsOrCount !== '' ? Number(repsOrCount) : null,
        durationMins: durationMins !== '' ? Number(durationMins) : null,
        weightKg: weightKg !== '' ? Number(weightKg) : null,
        loggedAtISO: new Date().toISOString(),
      };
      await onUpdateLog(dateKey, (curr) => ({
        ...curr,
        workouts: [...(curr.workouts || []), entry],
      }));
      setCustomExercise('');
      setSets('');
      setRepsOrCount('');
      setDurationMins('');
      setWeightKg('');
    } finally {
      setSavingWorkout(false);
    }
  };

  const handleDeleteWorkout = async (id) => {
    await onUpdateLog(dateKey, (curr) => ({
      ...curr,
      workouts: (curr.workouts || []).filter((w) => w.id !== id),
    }));
  };

  return (
    <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-5 lg:col-span-3">
      {/* Steps Section */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-teal-500/15 text-teal-400 flex items-center justify-center">
              <Footprints className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-base">Steps &amp; Workouts</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Daily step goal: {targetSteps.toLocaleString()} steps
              </p>
            </div>
          </div>
          <span className="text-lg font-bold text-teal-400">
            {currentSteps.toLocaleString()} <span className="text-xs font-normal text-slate-400">steps</span>
          </span>
        </div>

        <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-teal-500 to-emerald-400 rounded-full transition-all duration-300"
            style={{ width: `${stepsPct}%` }}
          />
        </div>

        <form onSubmit={handleSaveSteps} className="flex gap-2 max-w-md">
          <input
            type="number"
            min="0"
            max="150000"
            placeholder="Enter today's steps"
            value={stepsInput}
            onChange={(e) => setStepsInput(e.target.value)}
            className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
          <button
            type="submit"
            disabled={savingSteps}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-600 text-white text-sm font-semibold transition cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" /> Save Steps
          </button>
        </form>
      </div>

      {/* Workouts Section */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Dumbbell className="w-4 h-4 text-emerald-500" /> Log Exercise / Workout
        </div>

        <form onSubmit={handleAddWorkout} className="grid grid-cols-2 sm:grid-cols-12 gap-2.5">
          <select
            value={exerciseChoice}
            onChange={(e) => setExerciseChoice(e.target.value)}
            className="col-span-2 sm:col-span-3 px-3 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            {EXERCISE_PRESETS.map((ex) => (
              <option key={ex} value={ex}>
                {ex}
              </option>
            ))}
          </select>

          {exerciseChoice === 'Custom' && (
            <input
              type="text"
              required
              placeholder="Exercise name"
              value={customExercise}
              onChange={(e) => setCustomExercise(e.target.value)}
              className="col-span-2 sm:col-span-3 px-3 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          )}

          <input
            type="number"
            min="1"
            placeholder="Sets"
            value={sets}
            onChange={(e) => setSets(e.target.value)}
            className="col-span-1 sm:col-span-2 px-3 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <input
            type="number"
            min="1"
            placeholder="Reps / Count"
            value={repsOrCount}
            onChange={(e) => setRepsOrCount(e.target.value)}
            className="col-span-1 sm:col-span-2 px-3 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <input
            type="number"
            min="1"
            placeholder="Mins"
            value={durationMins}
            onChange={(e) => setDurationMins(e.target.value)}
            className="col-span-1 sm:col-span-1 px-2.5 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <input
            type="number"
            min="0"
            step="0.5"
            placeholder="Weight (kg)"
            value={weightKg}
            onChange={(e) => setWeightKg(e.target.value)}
            className="col-span-1 sm:col-span-2 px-3 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <button
            type="submit"
            disabled={savingWorkout}
            className="col-span-2 sm:col-span-2 inline-flex items-center justify-center gap-1 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold transition cursor-pointer disabled:opacity-50"
          >
            <Plus className="w-4 h-4" /> Add
          </button>
        </form>

        {workouts.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {workouts.map((w) => (
              <div
                key={w.id}
                className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 text-sm"
              >
                <div>
                  <p className="font-semibold">{w.exerciseName}</p>
                  <p className="text-xs text-slate-400">
                    {[
                      w.sets ? `${w.sets} sets` : null,
                      w.repsOrCount ? `${w.repsOrCount} reps` : null,
                      w.durationMins ? `${w.durationMins} mins` : null,
                      w.weightKg ? `${w.weightKg} kg` : null,
                    ]
                      .filter(Boolean)
                      .join(' • ') || 'Completed'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteWorkout(w.id)}
                  className="text-slate-400 hover:text-rose-500 transition cursor-pointer"
                  title="Delete workout"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400">No workouts logged for this date yet.</p>
        )}
      </div>
    </section>
  );
}
