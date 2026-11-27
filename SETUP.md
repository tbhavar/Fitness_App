# 5-Minute Firebase Setup Guide (100% Free Spark Plan — No Credit Card Required)

Follow these steps to connect **OG Fitness App** to your own free Firebase project:

## 1. Create a Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/).
2. Click **Add project**, name it `og-fitness-app` (or anything you like), and click **Create project** (Google Analytics is optional).
3. Ensure your project is on the **Spark Plan (Free)** — no billing account or credit card is needed.

## 2. Enable Google Authentication
1. In the left sidebar, go to **Build → Authentication** and click **Get started**.
2. Under **Sign-in method**, click **Google**, toggle **Enable**, select a support email, and click **Save**.
3. *(For deployed domains)* Under **Authentication → Settings → Authorized domains**, add your Vercel / GitHub Pages / Firebase Hosting domain if it is not already listed.

## 3. Enable Cloud Firestore & Security Rules
1. In the left sidebar, go to **Build → Firestore Database** and click **Create database**.
2. Choose **Start in production mode**, select your closest region, and click **Enable**.
3. Go to the **Rules** tab and paste the contents of `firestore.rules` from this repository:
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /users/{userId} {
         allow read: if request.auth != null;
         allow write: if request.auth != null && request.auth.uid == userId;

         match /dailyLogs/{dateId} {
           allow read: if request.auth != null;
           allow write: if request.auth != null && request.auth.uid == userId;
         }

         match /transformationPhotos/{monthId} {
           allow read, write: if request.auth != null && request.auth.uid == userId;
         }
       }
     }
   }
   ```
4. Click **Publish**.

## 4. Register Web App & Paste Config Keys
1. Click the **Gear icon → Project settings**, scroll to **Your apps**, and click the **`</>` (Web)** icon.
2. Register the app (e.g., `og-fitness-web`).
3. Copy `.env.example` to `.env` in the project root and paste the `firebaseConfig` values:
   ```env
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_STORAGE_BUCKET=...
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   ```

## 5. Run Locally
```bash
npm install
npm run dev
```
