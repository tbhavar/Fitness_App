# OG Fitness App

A production-ready, zero-cost personal fitness & transformation tracker built with **React (Vite)**, **Tailwind CSS**, **Recharts**, **Lucide Icons**, and **Firebase (Free Spark Plan)**.

## Features
- **Zero Dummy Data:** Clean empty states until the signed-in user logs real entries.
- **Google Sign-In & Strict Isolation:** Each user's data is isolated under `users/{uid}` via `firestore.rules`.
- **Interchangeable Height Units:** Input and switch seamlessly between `cm`, `in`, and `ft + in` (stored internally as `heightCm`).
- **Daily Logging Dashboard (Date-Selectable):**
  - Weight log with exact date/time & multiple entries per day.
  - Automatic Daily BMI calculator with color-coded category badge & visual gauge.
  - Sleep duration (hours/minutes + bedtime-to-wakeup calculator), sleep quality (1–5), and energy level (1–10).
  - Water intake with quick-add buttons (`+250 ml`, `+500 ml`, `+1 L`) and live progress bar.
  - Indian Dishes & Calorie Intake log with **My Frequent Dishes** auto-populated strictly from your own history.
  - Daily Steps counter & Workout/Exercise logger (sets, reps/count, duration, weight).
- **2-Hour Smart Web Notifications (`public/sw.js`):**
  - Checks every 2 hours for pending items across the 5 core daily logs.
  - Automatically stops once all 5 are completed for today, and pauses during your configured Sleep Schedule (`Bedtime` → `Wake-up Time`).
- **Monthly Transformation Photo Vault:**
  - Enforces **1 photo per calendar month (`YYYY-MM`)**.
  - Client-side HTML5 Canvas compression (`max-width: 800px`, WebP/JPEG `0.72`, `< 250 KB`) stored directly in Firestore (no paid Firebase Storage needed).
  - Chronological timeline and interactive before/after comparison slider.
- **Analytics & Progress Trends:** Weight & BMI trend line (with Target Weight reference line), Calories, Steps, and Sleep vs. Energy charts.

## Quick Start
1. See [SETUP.md](./SETUP.md) for the 5-minute Firebase Console setup.
2. Copy `.env.example` to `.env` and fill in your Firebase keys.
3. Run:
   ```bash
   npm install
   npm run dev
   ```

## Deploy (Vercel / GitHub Pages / Firebase Hosting)
- **Production build:** `npm run build` outputs to `dist/` (uses relative `./` asset base so it works on GitHub Pages, Vercel, or Firebase Hosting).
- Remember to add your `VITE_FIREBASE_*` environment variables in your hosting provider's dashboard (e.g., Vercel Project Settings → Environment Variables or GitHub Actions Secrets).

## Push to GitHub (`https://github.com/tbhavar/Fitness_App`)
```bash
git add .
git commit -m "Initial commit: OG Fitness App"
git branch -M main
git push -u origin main
```
