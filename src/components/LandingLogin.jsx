import { Activity, AlertTriangle, Camera, Droplets, Flame, Moon, ShieldCheck } from 'lucide-react';
import { isFirebaseConfigured } from '../firebase/config';
import { useAuth } from '../hooks/useAuth';

export default function LandingLogin() {
  const { signInWithGoogle, authError } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col justify-between">
      <header className="w-full max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Activity className="w-6 h-6 text-white" />
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight">OG Fitness App</span>
            <p className="text-xs text-slate-500 dark:text-slate-400">Personal Health &amp; Transformation</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
          <ShieldCheck className="w-3.5 h-3.5" /> Private &amp; User-Isolated
        </span>
      </header>

      <main className="w-full max-w-5xl mx-auto px-6 py-10 grid lg:grid-cols-2 gap-10 items-center">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-200/70 dark:bg-slate-800/80 text-xs font-semibold text-slate-700 dark:text-slate-300">
            Zero Dummy Data • 100% Real-Time Firestore Sync
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            Track every rep, meal, and milestone in{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-teal-400">
              under 60 seconds
            </span>
            .
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            Built for consistent daily logging — weight with exact timestamps, automatic BMI, Indian dish
            calorie tracking, hydration, sleep, workouts, and a monthly transformation photo vault.
          </p>

          {!isFirebaseConfigured && (
            <div className="p-4 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-200 text-sm flex gap-3">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-amber-500" />
              <div>
                <p className="font-semibold">Firebase environment keys not detected</p>
                <p className="mt-1 text-xs opacity-90">
                  Copy <code className="px-1 py-0.5 rounded bg-black/10 dark:bg-white/10">.env.example</code> to{' '}
                  <code className="px-1 py-0.5 rounded bg-black/10 dark:bg-white/10">.env</code> and paste your
                  Firebase project credentials (see <code className="px-1 py-0.5 rounded bg-black/10 dark:bg-white/10">SETUP.md</code>).
                </p>
              </div>
            </div>
          )}

          {authError && (
            <div className="p-3.5 rounded-xl border border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-300 text-sm">
              {authError}
            </div>
          )}

          <div className="pt-2">
            <button
              type="button"
              onClick={signInWithGoogle}
              disabled={!isFirebaseConfigured}
              className="inline-flex items-center justify-center gap-3 px-6 py-3.5 rounded-xl font-semibold text-sm bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 shadow-lg transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              Sign in with Google
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
            <Flame className="w-6 h-6 text-orange-500" />
            <h3 className="font-semibold text-sm">Indian Meals &amp; Macros</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Log Phulkas, Dal, Poha, Paneer &amp; reuse your own frequent dishes in one tap.
            </p>
          </div>
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
            <Droplets className="w-6 h-6 text-sky-500" />
            <h3 className="font-semibold text-sm">Hydration &amp; Steps</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Quick-add +250ml, +500ml, +1L water and track workouts with sets &amp; reps.
            </p>
          </div>
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
            <Moon className="w-6 h-6 text-indigo-500" />
            <h3 className="font-semibold text-sm">Smart Sleep Pause</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              2-hour reminders automatically pause during your bedtime-to-wake-up window.
            </p>
          </div>
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
            <Camera className="w-6 h-6 text-emerald-500" />
            <h3 className="font-semibold text-sm">Monthly Photo Vault</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              1 compressed photo per month with side-by-side transformation comparison.
            </p>
          </div>
        </div>
      </main>

      <footer className="w-full max-w-6xl mx-auto px-6 py-4 text-xs text-slate-500 dark:text-slate-500 flex justify-between">
        <span>OG Fitness App</span>
        <span>Built on Firebase Free Spark Plan</span>
      </footer>
    </div>
  );
}
