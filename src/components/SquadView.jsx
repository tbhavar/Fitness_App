import { Droplets, Flame, Footprints, Scale, Target, Users } from 'lucide-react';
import { calculateBMI, getBMICategory } from '../utils/bmi';
import { getLocalDateKey } from '../utils/dateTime';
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

export default function SquadView({ currentUid, squadProfiles = [], squadLoading }) {
  const todayKey = getLocalDateKey();
  const activeMembers = squadProfiles.filter((m) => m.onboardingCompleted);

  if (squadLoading) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center text-sm text-slate-400">
        Loading squad profiles...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold">Fitness Squad</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Live profile goals &amp; latest stats across signed-in members. Detailed logs &amp; photos stay private.
            </p>
          </div>
        </div>
        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
          {activeMembers.length} {activeMembers.length === 1 ? 'Member' : 'Members'}
        </span>
      </div>

      {activeMembers.length <= 1 && (
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-900/60 text-xs text-slate-500 dark:text-slate-400">
          Once other users sign in with Google and complete onboarding, their profile updates and latest stats will appear here automatically.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {activeMembers.map((member) => {
          const isMe = member.uid === currentUid;
          const displayWeight = member.latestWeightKg ?? member.startingWeightKg ?? null;
          const bmi =
            member.latestBmi ??
            (displayWeight && member.heightCm
              ? calculateBMI(displayWeight, member.heightCm)
              : null);
          const bmiInfo = getBMICategory(bmi);
          const isTodayStats = member.todaySummaryDate === todayKey;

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

              {/* Today's Snapshot */}
              <div className="space-y-2">
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {isTodayStats ? "Today's Progress" : 'Daily Targets'}
                </p>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800 flex items-center gap-1.5">
                    <Footprints className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                    <span className="truncate font-medium">
                      {isTodayStats
                        ? `${(member.todaySteps || 0).toLocaleString()}`
                        : `${(member.targetSteps || 8000).toLocaleString()}`}
                    </span>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800 flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                    <span className="truncate font-medium">
                      {isTodayStats
                        ? `${member.todayCalories || 0} kcal`
                        : `${member.targetCalories || 2000} kcal`}
                    </span>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800 flex items-center gap-1.5">
                    <Droplets className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                    <span className="truncate font-medium">
                      {isTodayStats
                        ? `${((member.todayWaterMl || 0) / 1000).toFixed(1)} L`
                        : `${((member.targetWaterMl || 3000) / 1000).toFixed(1)} L`}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
