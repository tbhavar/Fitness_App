import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  setDoc,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { calculateBMI } from '../utils/bmi';
import { getLocalDateKey } from '../utils/dateTime';

export function createEmptyDailyLog(dateKey) {
  return {
    date: dateKey,
    weightEntries: [],
    sleepHours: null,
    sleepQuality: null,
    energyLevel: null,
    waterIntakeMl: 0,
    meals: [],
    steps: 0,
    workouts: [],
  };
}

export function useFirestoreData(uid) {
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(Boolean(uid));
  const [squadProfiles, setSquadProfiles] = useState([]);
  const [squadLoading, setSquadLoading] = useState(Boolean(uid));
  const [dailyLogsMap, setDailyLogsMap] = useState({});
  const [logsLoading, setLogsLoading] = useState(Boolean(uid));
  const [photos, setPhotos] = useState([]);
  const [photosLoading, setPhotosLoading] = useState(Boolean(uid));

  useEffect(() => {
    if (!uid || !db) {
      setProfile(null);
      setProfileLoading(false);
      setSquadProfiles([]);
      setSquadLoading(false);
      setDailyLogsMap({});
      setLogsLoading(false);
      setPhotos([]);
      setPhotosLoading(false);
      return undefined;
    }

    setProfileLoading(true);
    setSquadLoading(true);
    setLogsLoading(true);
    setPhotosLoading(true);

    const userRef = doc(db, 'users', uid);
    const unsubProfile = onSnapshot(
      userRef,
      (snap) => {
        setProfile(snap.exists() ? snap.data() : null);
        setProfileLoading(false);
      },
      (err) => {
        console.error('Profile snapshot error:', err);
        setProfileLoading(false);
      }
    );

    const usersColRef = collection(db, 'users');
    const unsubSquad = onSnapshot(
      usersColRef,
      (snap) => {
        const list = [];
        snap.forEach((d) => {
          list.push({ uid: d.id, ...d.data() });
        });
        list.sort((a, b) => (b.updatedAtISO || '').localeCompare(a.updatedAtISO || ''));
        setSquadProfiles(list);
        setSquadLoading(false);
      },
      (err) => {
        console.warn('Squad profiles snapshot error (check Firestore rules):', err.message);
        setSquadLoading(false);
      }
    );

    const logsRef = collection(db, 'users', uid, 'dailyLogs');
    const unsubLogs = onSnapshot(
      logsRef,
      (snap) => {
        const next = {};
        snap.forEach((d) => {
          next[d.id] = { ...createEmptyDailyLog(d.id), ...d.data(), date: d.id };
        });
        setDailyLogsMap(next);
        setLogsLoading(false);
      },
      (err) => {
        console.error('DailyLogs snapshot error:', err);
        setLogsLoading(false);
      }
    );

    const photosQuery = query(
      collection(db, 'users', uid, 'transformationPhotos'),
      orderBy('month', 'asc')
    );
    const unsubPhotos = onSnapshot(
      photosQuery,
      (snap) => {
        const list = [];
        snap.forEach((d) => {
          list.push({ id: d.id, ...d.data() });
        });
        setPhotos(list);
        setPhotosLoading(false);
      },
      (err) => {
        console.error('Photos snapshot error:', err);
        setPhotosLoading(false);
      }
    );

    return () => {
      unsubProfile();
      unsubSquad();
      unsubLogs();
      unsubPhotos();
    };
  }, [uid]);

  const saveProfile = useCallback(
    async (data) => {
      if (!uid || !db) return;
      const userRef = doc(db, 'users', uid);
      await setDoc(
        userRef,
        {
          ...data,
          updatedAtISO: new Date().toISOString(),
        },
        { merge: true }
      );
    },
    [uid]
  );

  const updateDailyLog = useCallback(
    async (dateKey, updater) => {
      if (!uid || !db || !dateKey) return;
      const current = dailyLogsMap[dateKey] || createEmptyDailyLog(dateKey);
      const next = typeof updater === 'function' ? updater(current) : { ...current, ...updater };
      const nowISO = new Date().toISOString();
      const logRef = doc(db, 'users', uid, 'dailyLogs', dateKey);
      await setDoc(
        logRef,
        {
          ...next,
          date: dateKey,
          updatedAtISO: nowISO,
        },
        { merge: true }
      );

      // Sync lightweight summary stats onto users/{uid} so squad members see live progress
      const todayKey = getLocalDateKey();
      const entries = next.weightEntries || [];
      const latestWeight = entries.length > 0 ? entries[entries.length - 1].weightKg : null;
      const summaryPatch = {
        lastActiveDate: dateKey,
        updatedAtISO: nowISO,
      };
      if (latestWeight != null) {
        summaryPatch.latestWeightKg = latestWeight;
        summaryPatch.latestBmi = profile?.heightCm
          ? calculateBMI(latestWeight, profile.heightCm)
          : null;
      }
      if (dateKey === todayKey) {
        summaryPatch.todaySummaryDate = todayKey;
        summaryPatch.todaySteps = next.steps || 0;
        summaryPatch.todayWaterMl = next.waterIntakeMl || 0;
        summaryPatch.todayCalories = (next.meals || []).reduce(
          (sum, m) => sum + (Number(m.calories) || 0),
          0
        );
        summaryPatch.todayEnergyLevel = next.energyLevel ?? null;
      }
      await setDoc(doc(db, 'users', uid), summaryPatch, { merge: true });
    },
    [uid, dailyLogsMap, profile?.heightCm]
  );

  const saveTransformationPhoto = useCallback(
    async (monthKey, payload) => {
      if (!uid || !db || !monthKey) return;
      const photoRef = doc(db, 'users', uid, 'transformationPhotos', monthKey);
      await setDoc(photoRef, {
        ...payload,
        month: monthKey,
        uploadedAtISO: new Date().toISOString(),
      });
    },
    [uid]
  );

  const deleteTransformationPhoto = useCallback(
    async (monthKey) => {
      if (!uid || !db || !monthKey) return;
      const photoRef = doc(db, 'users', uid, 'transformationPhotos', monthKey);
      await deleteDoc(photoRef);
    },
    [uid]
  );

  // Derive "My Frequent Dishes" strictly from this user's previously logged meals
  const frequentDishes = useMemo(() => {
    const counts = new Map();
    Object.values(dailyLogsMap).forEach((log) => {
      (log.meals || []).forEach((meal) => {
        const key = `${(meal.dishName || '').trim().toLowerCase()}|${(meal.portion || '').trim().toLowerCase()}`;
        if (!meal.dishName) return;
        const existing = counts.get(key);
        if (existing) {
          existing.count += 1;
          existing.lastLoggedISO = meal.loggedAtISO || existing.lastLoggedISO;
          existing.calories = meal.calories;
          existing.proteinG = meal.proteinG ?? existing.proteinG;
          existing.carbsG = meal.carbsG ?? existing.carbsG;
          existing.fatsG = meal.fatsG ?? existing.fatsG;
        } else {
          counts.set(key, {
            key,
            dishName: meal.dishName.trim(),
            portion: (meal.portion || '').trim(),
            calories: Number(meal.calories) || 0,
            proteinG: meal.proteinG ?? null,
            carbsG: meal.carbsG ?? null,
            fatsG: meal.fatsG ?? null,
            count: 1,
            lastLoggedISO: meal.loggedAtISO || '',
          });
        }
      });
    });

    return Array.from(counts.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 12);
  }, [dailyLogsMap]);

  // Sorted daily logs array ascending by date
  const sortedDailyLogs = useMemo(() => {
    return Object.values(dailyLogsMap).sort((a, b) => a.date.localeCompare(b.date));
  }, [dailyLogsMap]);

  return {
    profile,
    profileLoading,
    squadProfiles,
    squadLoading,
    dailyLogsMap,
    sortedDailyLogs,
    logsLoading,
    photos,
    photosLoading,
    frequentDishes,
    saveProfile,
    updateDailyLog,
    saveTransformationPhoto,
    deleteTransformationPhoto,
  };
}
