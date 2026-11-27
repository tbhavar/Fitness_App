import { Share, Smartphone, X } from 'lucide-react';

export default function IOSNotificationGuide({ onDismiss }) {
  return (
    <div className="p-4 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-900 dark:text-amber-200 text-xs space-y-2.5">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 font-semibold text-sm">
          <Smartphone className="w-4 h-4 text-amber-500 shrink-0" />
          <span>Enable 2-Hour Notifications on iPhone / iPad (iOS 16.4+)</span>
        </div>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="text-amber-500 hover:text-amber-400 cursor-pointer"
            title="Dismiss"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
      <p className="opacity-90">
        Apple requires web apps to be installed to your Home Screen before notifications can work on iOS:
      </p>
      <ol className="list-decimal list-inside space-y-1 opacity-95">
        <li>
          Open this site in <strong>Safari</strong> (Chrome/in-app browsers on iOS cannot enable web notifications).
        </li>
        <li className="flex flex-wrap items-center gap-1">
          <span>Tap the</span>
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-black/10 dark:bg-white/10 font-semibold">
            <Share className="w-3 h-3" /> Share
          </span>
          <span>button at the bottom of Safari.</span>
        </li>
        <li>
          Scroll down and tap <strong>Add to Home Screen</strong> → <strong>Add</strong>.
        </li>
        <li>
          Open <strong>OG Fitness App</strong> from your Home Screen icon, then go to{' '}
          <strong>Profile &amp; Goals</strong> and tap <strong>Enable</strong>.
        </li>
      </ol>
    </div>
  );
}
