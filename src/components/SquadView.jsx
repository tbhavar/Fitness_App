import { useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import {
  BatteryCharging,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Droplets,
  Dumbbell,
  Flame,
  Footprints,
  Moon,
  Scale,
  Target,
  Users,
  Utensils,
} from 'lucide-react';
import { db } from '../firebase/config';
import { calculateBMI, getBMICategory } from '../utils/bmi';
import { formatTimeShort, getLocalDateKey } from '../utils/dateTime';
import { formatHeight } from '../utils/units';

function formatRelativeUpdate(iso) {
  if (!iso) return 'No updates yet';
  const d = new Date(iso);
  return d.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function SquadMemberDailyDetails({ member, dateKey }) {
  const [log, setLog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expanded, setExpanded] = useState(true);

  useEffect(() => {
    if (!db || !member?.uid || !dateKey) return undefined;
    setLoading(true);
    setError(null);

    const logRef = doc(db, 'users', member.uid, 'dailyLogs', dateKey);
    const unsub = onSnapshot(
      logRef,
      (snap) => {
        setLog(snap.exists() ? snap.data() : null);
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      }
    );

    return () => unsub();
  }, [member?.uid, dateKey]);

  if (loading) {
    return <p className="text-xs text-slate-400 py-2">Loading {dateKey} log...</p>;
  }

  if (error) {
    return (
      <p className="text-xs text-amber-500 bg-amber-500/10 border border-amber-500/30 rounded-lg p-2.5">
        Unable to read daily log. Ensure updated Firestore Rules are published.
      </p>
    );
  }

  const weightEntries = log?.weightEntries || [];
  const latestWeight =
    weightEntries.length > 0 ? weightEntries[weightEntries.length - 1] : null;
  const dayBmi = latestWeight ? calculateBMI(latestWeight.weightKg, member.heightCm) : null;
  const meals = log?.meals || [];
  const totalCalories = meals.reduce((s, m) => s + (Number(m.calories) || 0), 0);
  const workouts = log?.workouts || [];
  const waterMl = log?.waterIntakeMl || 0;
  const steps = log?.steps || 0;
  const hasAnyEntry =
    weightEntries.length > 0 ||
    log?.sleepHours != null ||
    log?.energyLevel != null ||
    waterMl > 0 ||
    meals.length > 0 ||
    steps > 0 ||
    workouts.length > 0;

  if (!hasAnyEntry) {
    return (
      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 text-xs text-slate-400 text-center">
        No entries logged for {dateKey}.
      </div>
    );
  }

  return (
    <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
      >
        <span>Daily Log ({dateKey})</span>
        {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>

      {expanded && (
        <div className="space-y-2.5 text-xs">
          {/* Quick Metrics Grid */}
          <div className="grid grid-cols-2 gap-2">
            <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800 flex items-center gap-1.5">
              <Scale className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span>
                {latestWeight ? `${latestWeight.weightKg} kg` : '—'}
                {dayBmi != null ? ` (BMI ${dayBmi})` : ''}
              </span>
            </div>
            <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800 flex items-center gap-1.5">
              <Droplets className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <span>{waterMl} ml</span>
            </div>
            <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800 flex items-center gap-1.5">
              <Footprints className="w-3.5 h-3.5 text-teal-400 shrink-0" />
              <span>{steps.toLocaleString()} steps</span>
            </div>
            <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800 flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-orange-400 shrink-0" />
              <span>{totalCalories} kcal</span>
            </div>
            <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800 flex items-center gap-1.5">
              <Moon className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              <span>
                {log?.sleepHours != null ? `${log.sleepHours} hrs` : '—'}
                {log?.sleepQuality != null ? ` (${log.sleepQuality}★)` : ''}
              </span>
            </div>
            <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800 flex items-center gap-1.5">
              <BatteryCharging className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>{log?.energyLevel != null ? `Energy ${log.energyLevel}/10` : '—'}</span>
            </div>
          </div>

          {/* Meals List */}
          {meals.length > 0 && (
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800 space-y-1">
              <p className="font-semibold text-[11px] text-orange-400 flex items-center gap-1">
                <Utensils className="w-3 h-3" /> Meals ({meals.length})
              </p>
              <ul className="space-y-1 max-h-28 overflow-y-auto pr-1">
                {meals.map((m) => (
                  <li key={m.id} className="flex justify-between gap-2 text-[11px]">
                    <span className="truncate">
                      <span className="text-slate-400">{m.mealType}:</span> {m.dishName}
                    </span>
                    <span className="font-semibold shrink-0">{m.calories} kcal</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Workouts List */}
          {workouts.length > 0 && (
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800 space-y-1">
              <p className="font-semibold text-[11px] text-emerald-500 flex items-center gap-1">
                <Dumbbell className="w-3 h-3" /> Workouts ({workouts.length})
              </p>
              <ul className="space-y-1 max-h-28 overflow-y-auto pr-1">
                {workouts.map((w) => (
                  <li key={w.id} className="flex justify-between gap-2 text-[11px]">
                    <span className="font-medium truncate">{w.exerciseName}</span>
                    <span className="text-slate-400 shrink-0">
                      {[
                        w.sets ? `${w.sets}x` : null,
                        w.repsOrCount ? `${w.repsOrCount}` : null,
                        w.durationMins ? `${w.durationMins}m` : null,
                        w.weightKg ? `${w.weightKg}kg` : null,
                      ]
                        .filter(Boolean)
                        .join(' ')}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Weight Timestamps */}
          {weightEntries.length > 1 && (
            <p className="text-[10px] text-slate-400">
              Weight logs:{' '}
              {weightEntries
                .map((e) => `${e.weightKg}kg (${formatTimeShort(e.loggedAtISO)})`)
                .join(', ')}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default function SquadView({ currentUid, squadProfiles = [], squadLoading }) {
  const todayKey = getLocalDateKey();
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const activeMembers = squadProfiles.filter((m) => m.onboardingCompleted);

  const shiftDate = (deltaDays) => {
    const [y, m, d] = selectedDate.split('-').map(Number);
    const dt = new Date(y, m - 1, d + deltaDays);
    setSelectedDate(getLocalDateKey(dt));
  };

  if (squadLoading) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center text-sm text-slate-400">
        Loading squad profiles...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Date Picker */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold">Fitness Squad</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              View squad members&apos; goals and daily logs for any date. Transformation photos stay private.
            </p>
          </div>
        </div>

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
              onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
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
              onClick={() => setSelectedDate(todayKey)}
              className="px-3 py-1.5 rounded-xl bg-emerald-500/15 text-emerald-500 text-xs font-semibold hover:bg-emerald-500/25 transition cursor-pointer"
            >
              Today
            </button>
          )}
        </div>
      </div>

      {activeMembers.length <= 1 && (
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-900/60 text-xs text-slate-500 dark:text-slate-400">
          Once other users sign in with Google and complete onboarding, their profile updates and daily logs will appear here automatically.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-start">
        {activeMembers.map((member) => {
          const isMe = member.uid === currentUid;
          const displayWeight = member.latestWeightKg ?? member.startingWeightKg ?? null;
          const bmi =
            member.latestBmi ??
            (displayWeight && member.heightCm
              ? calculateBMI(displayWeight, member.heightCm)
              : null);
          const bmiInfo = getBMICategory(bmi);

          return (
            <div
              key={member.uid}
              className={`bg-white dark:bg-slate-900 border rounded-2xl p-5 shadow-sm space-y-4 ${
                isMe
                  ? 'border-emerald-500/50 ring-1 ring-emerald-500/20'
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              {/* Member Header */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {member.photoURL ? (
                    <img
                      src={member.photoURL}
                      alt={member.displayName || 'Member'}
                      className="w-11 h-11 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-full bg-emerald-500/15 text-emerald-500 font-bold flex items-center justify-center">
                      {(member.displayName || 'A').charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-bold text-sm truncate">
                        {member.displayName || 'Athlete'}
                      </h3>
                      {isMe && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500">
                          You
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Updated {formatRelativeUpdate(member.updatedAtISO)}
                    </p>
                  </div>
                </div>
                {bmi != null && (
                  <span
                    className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border shrink-0 ${bmiInfo.badgeBg}`}
                  >
                    BMI {bmi}
                  </span>
                )}
              </div>

              {/* Weight & Target */}
              <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 text-center">
                <div>
                  <p className="text-[10px] text-slate-400 uppercase">Height</p>
                  <p className="text-xs font-bold mt-0.5">
                    {formatHeight(member.heightCm, member.preferredHeightUnit)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 uppercase flex items-center justify-center gap-1">
                    <Scale className="w-3 h-3 text-emerald-500" /> Current
                  </p>
                  <p className="text-xs font-bold mt-0.5">
                    {displayWeight != null ? `${displayWeight} kg` : '—'}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 uppercase flex items-center justify-center gap-1">
                    <Target className="w-3 h-3 text-sky-400" /> Goal
                  </p>
                  <p className="text-xs font-bold mt-0.5">
                    {member.targetWeightKg ? `${member.targetWeightKg} kg` : '—'}
                  </p>
                </div>
              </div>

              {/* Date-selectable Daily Log Details */}
              <SquadMemberDailyDetails member={member} dateKey={selectedDate} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
