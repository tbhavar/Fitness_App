import { useState } from 'react';
import { Bell, CheckCircle2, Moon, Save, Sparkles, Target, User } from 'lucide-react';
import HeightInput from './HeightInput';
import IOSNotificationGuide from './IOSNotificationGuide';
import { sendTestNotification } from '../utils/notifications';

export default function ProfileGoalsForm({
  user,
  initialProfile,
  isOnboarding = false,
  notificationStatus,
  onEnableNotifications,
  onSave,
}) {
  const [heightCm, setHeightCm] = useState(initialProfile?.heightCm || '');
  const [preferredHeightUnit, setPreferredHeightUnit] = useState(
    initialProfile?.preferredHeightUnit || 'cm'
  );
  const [startingWeightKg, setStartingWeightKg] = useState(
    initialProfile?.startingWeightKg ?? ''
  );
  const [targetWeightKg, setTargetWeightKg] = useState(initialProfile?.targetWeightKg ?? '');
  const [targetEnergyLevel, setTargetEnergyLevel] = useState(
    initialProfile?.targetEnergyLevel ?? 8
  );
  const [targetCalories, setTargetCalories] = useState(initialProfile?.targetCalories ?? 2000);
  const [targetWaterMl, setTargetWaterMl] = useState(initialProfile?.targetWaterMl ?? 3000);
  const [targetSteps, setTargetSteps] = useState(initialProfile?.targetSteps ?? 8000);
  const [sleepStartTime, setSleepStartTime] = useState(
    initialProfile?.sleepStartTime || '23:00'
  );
  const [sleepEndTime, setSleepEndTime] = useState(initialProfile?.sleepEndTime || '07:00');
  const [notificationsEnabled, setNotificationsEnabled] = useState(
    Boolean(initialProfile?.notificationsEnabled)
  );
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSavedMsg('');

    const hCm = Number(heightCm);
    if (!hCm || hCm < 50 || hCm > 275) {
      setErrorMsg('Please enter a valid height.');
      return;
    }
    const tWeight = Number(targetWeightKg);
    if (!tWeight || tWeight < 20 || tWeight > 350) {
      setErrorMsg('Please enter a valid target weight in kg.');
      return;
    }

    setSaving(true);
    try {
      await onSave({
        displayName: user?.displayName || initialProfile?.displayName || 'Athlete',
        email: user?.email || initialProfile?.email || '',
        photoURL: user?.photoURL || initialProfile?.photoURL || '',
        heightCm: Number(hCm.toFixed(2)),
        preferredHeightUnit,
        startingWeightKg: startingWeightKg ? Number(startingWeightKg) : null,
        targetWeightKg: Number(tWeight),
        targetEnergyLevel: Number(targetEnergyLevel) || 8,
        targetCalories: Number(targetCalories) || 2000,
        targetWaterMl: Number(targetWaterMl) || 3000,
        targetSteps: Number(targetSteps) || 8000,
        sleepStartTime,
        sleepEndTime,
        notificationsEnabled,
        onboardingCompleted: true,
      });
      setSavedMsg('Profile & goals saved!');
    } catch (err) {
      setErrorMsg(err.message || 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleNotif = async () => {
    if (!notificationsEnabled) {
      const granted = await onEnableNotifications();
      setNotificationsEnabled(granted);
    } else {
      setNotificationsEnabled(false);
    }
  };

  return (
    <div className={isOnboarding ? 'min-h-screen bg-slate-50 dark:bg-slate-950 py-10 px-4' : ''}>
      <div className="max-w-3xl mx-auto">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center">
                {isOnboarding ? <Sparkles className="w-6 h-6" /> : <User className="w-6 h-6" />}
              </div>
              <div>
                <h2 className="text-xl font-bold">
                  {isOnboarding ? 'Welcome to OG Fitness App' : 'Profile & Daily Goals'}
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {isOnboarding
                    ? 'Set your baseline metrics, daily targets, and sleep quiet hours to get started.'
                    : 'Update your height unit, body targets, and notification quiet hours anytime.'}
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Body Metrics */}
            <div className="space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Target className="w-4 h-4 text-emerald-500" /> Body Metrics
              </h3>

              <HeightInput
                heightCm={heightCm}
                preferredUnit={preferredHeightUnit}
                onChange={({ heightCm: nextCm, preferredHeightUnit: nextUnit }) => {
                  setHeightCm(nextCm);
                  setPreferredHeightUnit(nextUnit);
                }}
              />

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Starting Weight (kg)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="20"
                    max="350"
                    placeholder="e.g. 78.5"
                    value={startingWeightKg}
                    onChange={(e) => setStartingWeightKg(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Target Weight (kg) *
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="20"
                    max="350"
                    required
                    placeholder="e.g. 70.0"
                    value={targetWeightKg}
                    onChange={(e) => setTargetWeightKg(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
            </div>

            {/* Daily Targets */}
            <div className="space-y-4 pt-2 border-t border-slate-200 dark:border-slate-800">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Daily Targets
              </h3>

              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <label className="font-medium text-slate-700 dark:text-slate-300">
                    Target Daily Energy Level
                  </label>
                  <span className="font-bold text-emerald-500">{targetEnergyLevel} / 10</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={targetEnergyLevel}
                  onChange={(e) => setTargetEnergyLevel(Number(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Daily Calories (kcal)
                  </label>
                  <input
                    type="number"
                    min="800"
                    max="6000"
                    step="50"
                    value={targetCalories}
                    onChange={(e) => setTargetCalories(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Daily Water (ml)
                  </label>
                  <input
                    type="number"
                    min="500"
                    max="10000"
                    step="250"
                    value={targetWaterMl}
                    onChange={(e) => setTargetWaterMl(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Daily Steps
                  </label>
                  <input
                    type="number"
                    min="1000"
                    max="50000"
                    step="500"
                    value={targetSteps}
                    onChange={(e) => setTargetSteps(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
            </div>

            {/* Sleep Schedule & Notifications */}
            <div className="space-y-4 pt-2 border-t border-slate-200 dark:border-slate-800">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Moon className="w-4 h-4 text-indigo-400" /> Sleep Schedule (Notification Quiet Hours)
              </h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Bedtime
                  </label>
                  <input
                    type="time"
                    value={sleepStartTime}
                    onChange={(e) => setSleepStartTime(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Wake-up Time
                  </label>
                  <input
                    type="time"
                    value={sleepEndTime}
                    onChange={(e) => setSleepEndTime(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <Bell className="w-4 h-4 text-emerald-500" />
                    <span className="text-sm font-medium">2-Hour Desktop Reminders</span>
                    {notificationStatus && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {notificationStatus.label}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Reminds every 2h if any of the 5 daily logs are pending, paused during sleep hours.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => sendTestNotification(notificationStatus?.pending || [])}
                    className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                  >
                    Test Notification
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleNotif}
                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition cursor-pointer ${
                      notificationsEnabled
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {notificationsEnabled ? 'Enabled' : 'Enable'}
                  </button>
                </div>
              </div>

              {notificationStatus?.state === 'ios_pwa_required' && <IOSNotificationGuide />}
            </div>

            {errorMsg && (
              <p className="text-sm text-rose-500 bg-rose-500/10 border border-rose-500/30 rounded-xl px-4 py-2.5">
                {errorMsg}
              </p>
            )}
            {savedMsg && (
              <p className="text-sm text-emerald-500 bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-4 py-2.5 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> {savedMsg}
              </p>
            )}

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-sm shadow-lg shadow-emerald-500/20 transition cursor-pointer disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : isOnboarding ? 'Complete Setup & Start Logging' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
