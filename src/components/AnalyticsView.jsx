import { useMemo } from 'react';
import { BarChart3 } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { calculateBMI } from '../utils/bmi';

export default function AnalyticsView({ sortedDailyLogs = [], profile }) {
  const weightBmiData = useMemo(() => {
    return sortedDailyLogs
      .map((log) => {
        const entries = log.weightEntries || [];
        if (entries.length === 0) return null;
        const latest = entries[entries.length - 1];
        const bmi = calculateBMI(latest.weightKg, profile?.heightCm);
        return {
          date: log.date.slice(5),
          weightKg: latest.weightKg,
          bmi,
        };
      })
      .filter(Boolean);
  }, [sortedDailyLogs, profile?.heightCm]);

  const caloriesStepsData = useMemo(() => {
    return sortedDailyLogs
      .map((log) => {
        const calories = (log.meals || []).reduce((s, m) => s + (Number(m.calories) || 0), 0);
        const steps = log.steps || 0;
        if (calories === 0 && steps === 0) return null;
        return {
          date: log.date.slice(5),
          calories,
          steps,
        };
      })
      .filter(Boolean);
  }, [sortedDailyLogs]);

  const sleepEnergyData = useMemo(() => {
    return sortedDailyLogs
      .map((log) => {
        if (log.sleepHours == null && log.energyLevel == null) return null;
        return {
          date: log.date.slice(5),
          sleepHours: log.sleepHours,
          energyLevel: log.energyLevel,
        };
      })
      .filter(Boolean);
  }, [sortedDailyLogs]);

  const hasAnyData =
    weightBmiData.length > 0 || caloriesStepsData.length > 0 || sleepEnergyData.length > 0;

  if (!hasAnyData) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center space-y-3">
        <BarChart3 className="w-10 h-10 text-slate-400 mx-auto" />
        <h3 className="text-lg font-bold">No Analytics Data Yet</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
          Start logging your daily weight, meals, steps, sleep, and energy on the Daily Log tab.
          Your real-time trends will appear here automatically.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Weight & BMI Trend */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-3">
        <h3 className="font-bold text-base">Weight &amp; BMI Trend</h3>
        {weightBmiData.length > 0 ? (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weightBmiData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis yAxisId="left" domain={['auto', 'auto']} tick={{ fontSize: 12 }} />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  domain={['auto', 'auto']}
                  tick={{ fontSize: 12 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '0.75rem',
                    color: '#f8fafc',
                  }}
                />
                <Legend />
                {profile?.targetWeightKg && (
                  <ReferenceLine
                    yAxisId="left"
                    y={profile.targetWeightKg}
                    stroke="#10b981"
                    strokeDasharray="4 4"
                    label={{ value: `Target ${profile.targetWeightKg}kg`, fill: '#10b981', fontSize: 11 }}
                  />
                )}
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="weightKg"
                  name="Weight (kg)"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="bmi"
                  name="BMI"
                  stroke="#38bdf8"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="text-sm text-slate-400 py-8 text-center">
            Log at least one weight entry to view your Weight &amp; BMI trend.
          </p>
        )}
      </div>

      {/* Calories & Steps */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-3">
          <h3 className="font-bold text-base">Daily Calorie Intake</h3>
          {caloriesStepsData.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={caloriesStepsData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      borderRadius: '0.75rem',
                      color: '#f8fafc',
                    }}
                  />
                  <Bar dataKey="calories" name="Calories (kcal)" fill="#f97316" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-sm text-slate-400 py-8 text-center">No calorie data logged yet.</p>
          )}
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-3">
          <h3 className="font-bold text-base">Daily Step Count</h3>
          {caloriesStepsData.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={caloriesStepsData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      borderRadius: '0.75rem',
                      color: '#f8fafc',
                    }}
                  />
                  <Bar dataKey="steps" name="Steps" fill="#14b8a6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-sm text-slate-400 py-8 text-center">No step data logged yet.</p>
          )}
        </div>
      </div>

      {/* Sleep vs Energy */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-3">
        <h3 className="font-bold text-base">Energy Level vs. Sleep Hours</h3>
        {sleepEnergyData.length > 0 ? (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sleepEnergyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '0.75rem',
                    color: '#f8fafc',
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="sleepHours"
                  name="Sleep (hrs)"
                  stroke="#818cf8"
                  strokeWidth={2.5}
                />
                <Line
                  type="monotone"
                  dataKey="energyLevel"
                  name="Energy (1-10)"
                  stroke="#10b981"
                  strokeWidth={2.5}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="text-sm text-slate-400 py-8 text-center">
            Log sleep hours and energy levels to view this correlation.
          </p>
        )}
      </div>
    </div>
  );
}
