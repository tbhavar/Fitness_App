import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  Bell,
  Camera,
  ClipboardList,
  LogOut,
  Moon,
  Sun,
  User,
  Users,
} from 'lucide-react';
import AnalyticsView from './components/AnalyticsView';
import DailyDashboard from './components/dashboard/DailyDashboard';
import IOSNotificationGuide from './components/IOSNotificationGuide';
import LandingLogin from './components/LandingLogin';
import ProfileGoalsForm from './components/ProfileGoalsForm';
import SquadView from './components/SquadView';
import TransformationVault from './components/TransformationVault';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { createEmptyDailyLog, useFirestoreData } from './hooks/useFirestoreData';
import { getLocalDateKey } from './utils/dateTime';
import {
  evaluateAndTriggerReminder,
  getNotificationStatus,
  registerServiceWorker,
  sendTestNotification,
} from './utils/notifications';

const TABS = [
  { id: 'daily', label: 'Daily Log', icon: ClipboardList },
  { id: 'photos', label: 'Transformation', icon: Camera },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'squad', label: 'Squad', icon: Users },
  { id: 'profile', label: 'Profile & Goals', icon: User },
];

function AppShell() {
  const { user, authLoading, logout } = useAuth();
  const {
    profile,
    profileLoading,
    squadProfiles,
    squadLoading,
    dailyLogsMap,
    sortedDailyLogs,
    photos,
    frequentDishes,
    saveProfile,
    updateDailyLog,
    saveTransformationPhoto,
    deleteTransformationPhoto,
  } = useFirestoreData(user?.uid);

  const [activeTab, setActiveTab] = useState('daily');
  const [selectedDate, setSelectedDate] = useState(() => getLocalDateKey());
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('og_fitness_theme');
    return saved ? saved === 'dark' : true;
  });
  const [notifPermission, setNotifPermission] = useState(() =>
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'default'
  );
  const [iosGuideDismissed, setIosGuideDismissed] = useState(() =>
    Boolean(localStorage.getItem('og_fitness_ios_guide_dismissed'))
  );

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('og_fitness_theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => {
    registerServiceWorker();
  }, []);

  const todayKey = getLocalDateKey();
  const todayLog = dailyLogsMap[todayKey] || createEmptyDailyLog(todayKey);
  const selectedLog = dailyLogsMap[selectedDate] || createEmptyDailyLog(selectedDate);

  const notificationStatus = useMemo(
    () =>
      getNotificationStatus({
        permission: notifPermission,
        enabled: Boolean(profile?.notificationsEnabled),
        profile,
        todayLog,
      }),
    [notifPermission, profile, todayLog]
  );

  // Check every 60s whether a 2-hour reminder should fire (respecting sleep pause & 5-pillar completion)
  useEffect(() => {
    if (!user?.uid || !profile?.onboardingCompleted) return undefined;
    evaluateAndTriggerReminder({ uid: user.uid, profile, todayLog });
    const interval = setInterval(() => {
      evaluateAndTriggerReminder({ uid: user.uid, profile, todayLog });
    }, 60 * 1000);
    return () => clearInterval(interval);
  }, [user?.uid, profile, todayLog]);

  const handleEnableNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return false;
    const perm = await Notification.requestPermission();
    setNotifPermission(perm);
    return perm === 'granted';
  };

  if (authLoading || (user && profileLoading)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400">
          <Activity className="w-6 h-6 text-emerald-500 animate-pulse" />
          <span className="text-sm font-medium">Loading OG Fitness App...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LandingLogin />;
  }

  if (!profile?.onboardingCompleted) {
    return (
      <ProfileGoalsForm
        user={user}
        initialProfile={profile}
        isOnboarding
        notificationStatus={notificationStatus}
        onEnableNotifications={handleEnableNotifications}
        onSave={saveProfile}
      />
    );
  }

  const badgeTone =
    notificationStatus.state === 'active'
      ? 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30'
      : notificationStatus.state === 'sleep_paused'
      ? 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30'
      : notificationStatus.state === 'completed'
      ? 'bg-teal-500/15 text-teal-400 border-teal-500/30'
      : 'bg-amber-500/15 text-amber-500 border-amber-500/30';

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 backdrop-blur-md bg-white/85 dark:bg-slate-950/85 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold leading-none">OG Fitness App</h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {user.displayName || user.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => sendTestNotification(notificationStatus.pending)}
              title="Click to send a test notification"
              className={`hidden sm:inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full border cursor-pointer transition ${badgeTone}`}
            >
              <Bell className="w-3.5 h-3.5" />
              {notificationStatus.label}
            </button>

            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              title="Toggle theme"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 flex gap-1 overflow-x-auto">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 whitespace-nowrap transition cursor-pointer ${
                  active
                    ? 'border-emerald-500 text-emerald-500'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {notificationStatus.state === 'ios_pwa_required' && !iosGuideDismissed && (
          <IOSNotificationGuide
            onDismiss={() => {
              localStorage.setItem('og_fitness_ios_guide_dismissed', '1');
              setIosGuideDismissed(true);
            }}
          />
        )}
        {activeTab === 'daily' && (
          <DailyDashboard
            selectedDate={selectedDate}
            onChangeDate={setSelectedDate}
            log={selectedLog}
            profile={profile}
            frequentDishes={frequentDishes}
            onUpdateLog={updateDailyLog}
          />
        )}

        {activeTab === 'photos' && (
          <TransformationVault
            photos={photos}
            sortedDailyLogs={sortedDailyLogs}
            profile={profile}
            onSavePhoto={saveTransformationPhoto}
            onDeletePhoto={deleteTransformationPhoto}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsView sortedDailyLogs={sortedDailyLogs} profile={profile} />
        )}

        {activeTab === 'squad' && (
          <SquadView
            currentUid={user.uid}
            squadProfiles={squadProfiles}
            squadLoading={squadLoading}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileGoalsForm
            user={user}
            initialProfile={profile}
            notificationStatus={notificationStatus}
            onEnableNotifications={handleEnableNotifications}
            onSave={saveProfile}
          />
        )}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
