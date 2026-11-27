import { useMemo, useState } from 'react';
import { Flame, Plus, Search, Sparkles, Trash2, Utensils, Wand2 } from 'lucide-react';
import { estimateMealNutrition, lookupOpenFoodFacts } from '../../utils/calorieEstimator';
import { formatTimeShort } from '../../utils/dateTime';

const MEAL_SLOTS = ['Breakfast', 'Lunch', 'Evening Snacks', 'Dinner', 'Other'];

export default function MealsCaloriesCard({
  dateKey,
  log,
  profile,
  frequentDishes = [],
  onUpdateLog,
}) {
  const [mealType, setMealType] = useState('Breakfast');
  const [dishName, setDishName] = useState('');
  const [portion, setPortion] = useState('');
  const [manualCalories, setManualCalories] = useState('');
  const [proteinG, setProteinG] = useState('');
  const [carbsG, setCarbsG] = useState('');
  const [fatsG, setFatsG] = useState('');
  const [showMacros, setShowMacros] = useState(false);
  const [offResults, setOffResults] = useState([]);
  const [offLoading, setOffLoading] = useState(false);
  const [offError, setOffError] = useState('');
  const [saving, setSaving] = useState(false);

  const estimate = useMemo(
    () => estimateMealNutrition(dishName, portion),
    [dishName, portion]
  );

  const effectiveCalories =
    manualCalories !== '' ? manualCalories : estimate ? String(estimate.calories) : '';

  const meals = log?.meals || [];
  const totalCalories = meals.reduce((sum, m) => sum + (Number(m.calories) || 0), 0);
  const totalProtein = meals.reduce((sum, m) => sum + (Number(m.proteinG) || 0), 0);
  const targetCalories = profile?.targetCalories || 2000;
  const pct = Math.min(100, Math.round((totalCalories / targetCalories) * 100));

  const handleAddMeal = async (e) => {
    e.preventDefault();
    if (!dishName.trim() || effectiveCalories === '') return;
    setSaving(true);
    try {
      const entry = {
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        mealType,
        dishName: dishName.trim(),
        portion: portion.trim() || '1 serving',
        calories: Number(effectiveCalories) || 0,
        proteinG:
          proteinG !== ''
            ? Number(proteinG)
            : estimate?.proteinG ?? null,
        carbsG:
          carbsG !== ''
            ? Number(carbsG)
            : estimate?.carbsG ?? null,
        fatsG:
          fatsG !== ''
            ? Number(fatsG)
            : estimate?.fatsG ?? null,
        estimated: manualCalories === '' && Boolean(estimate),
        loggedAtISO: new Date().toISOString(),
      };
      await onUpdateLog(dateKey, (curr) => ({
        ...curr,
        meals: [...(curr.meals || []), entry],
      }));
      setDishName('');
      setPortion('');
      setManualCalories('');
      setProteinG('');
      setCarbsG('');
      setFatsG('');
      setOffResults([]);
      setOffError('');
    } finally {
      setSaving(false);
    }
  };

  const handleOpenFoodFactsSearch = async () => {
    if (!dishName.trim()) return;
    setOffLoading(true);
    setOffError('');
    try {
      const results = await lookupOpenFoodFacts(dishName);
      setOffResults(results);
      if (results.length === 0) {
        setOffError('No packaged food matches found. Enter calories manually below.');
      }
    } catch {
      setOffError('Could not reach OpenFoodFacts. Enter calories manually.');
    } finally {
      setOffLoading(false);
    }
  };

  const applyOpenFoodFactsItem = (item) => {
    setManualCalories(String(item.caloriesPer100g));
    setProteinG(String(item.proteinPer100g));
    setCarbsG(String(item.carbsPer100g));
    setFatsG(String(item.fatsPer100g));
    if (!portion) setPortion('100g');
    setOffResults([]);
  };

  const handleQuickAddFrequent = async (dish) => {
    const entry = {
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      mealType,
      dishName: dish.dishName,
      portion: dish.portion || '1 serving',
      calories: Number(dish.calories) || 0,
      proteinG: dish.proteinG ?? null,
      carbsG: dish.carbsG ?? null,
      fatsG: dish.fatsG ?? null,
      loggedAtISO: new Date().toISOString(),
    };
    await onUpdateLog(dateKey, (curr) => ({
      ...curr,
      meals: [...(curr.meals || []), entry],
    }));
  };

  const handleDeleteMeal = async (id) => {
    await onUpdateLog(dateKey, (curr) => ({
      ...curr,
      meals: (curr.meals || []).filter((m) => m.id !== id),
    }));
  };

  return (
    <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4 lg:col-span-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-orange-500/15 text-orange-400 flex items-center justify-center">
            <Utensils className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-base">Indian Dishes &amp; Auto Calorie Estimator</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Target: {targetCalories} kcal {totalProtein > 0 ? `• Protein: ${totalProtein.toFixed(1)}g` : ''}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-right">
          <Flame className="w-5 h-5 text-orange-500" />
          <span className="text-xl font-bold text-orange-400">{totalCalories}</span>
          <span className="text-xs text-slate-400">/ {targetCalories} kcal</span>
        </div>
      </div>

      {/* Calorie Progress Bar */}
      <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            totalCalories > targetCalories
              ? 'bg-rose-500'
              : 'bg-gradient-to-r from-orange-500 to-amber-400'
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* My Frequent Dishes (strictly user's own history) */}
      <div className="space-y-1.5">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" /> My Frequent Dishes (1-Tap Add to {mealType})
        </p>
        {frequentDishes.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {frequentDishes.map((dish) => (
              <button
                key={dish.key}
                type="button"
                onClick={() => handleQuickAddFrequent(dish)}
                className="text-xs px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-orange-500/15 hover:text-orange-400 border border-slate-200 dark:border-slate-700 transition cursor-pointer"
                title={`Click to log ${dish.dishName} (${dish.calories} kcal) under ${mealType}`}
              >
                + {dish.dishName} {dish.portion ? `(${dish.portion})` : ''} • {dish.calories} kcal
              </button>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400 italic">
            Dishes you log will automatically appear here for quick 1-tap reuse.
          </p>
        )}
      </div>

      {/* Dish Entry & Free Auto-Estimate Form */}
      <form onSubmit={handleAddMeal} className="space-y-3 pt-1">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
          <select
            value={mealType}
            onChange={(e) => setMealType(e.target.value)}
            className="sm:col-span-3 px-3 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            {MEAL_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            placeholder="Type dish, e.g. 2 Phulkas + 1 Katori Dal Tadka / Poha / 2 Boiled Eggs"
            value={dishName}
            onChange={(e) => setDishName(e.target.value)}
            className="sm:col-span-5 px-3 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
          <input
            type="text"
            placeholder="Portion (optional)"
            value={portion}
            onChange={(e) => setPortion(e.target.value)}
            className="sm:col-span-2 px-3 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
          <input
            type="number"
            required
            min="0"
            max="5000"
            placeholder={estimate ? `~${estimate.calories} kcal` : 'kcal *'}
            value={effectiveCalories}
            onChange={(e) => setManualCalories(e.target.value)}
            className="sm:col-span-2 px-3 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>

        {/* Live Estimation Preview Banner */}
        {estimate && (
          <div className="px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-700 dark:text-emerald-300 flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-1.5">
              <Wand2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span>
                Auto-estimated: <strong>~{estimate.calories} kcal</strong> (P: {estimate.proteinG}g, C:{' '}
                {estimate.carbsG}g, F: {estimate.fatsG}g)
              </span>
            </span>
            {manualCalories !== '' && (
              <button
                type="button"
                onClick={() => setManualCalories('')}
                className="underline hover:text-emerald-400 cursor-pointer"
              >
                Use estimate
              </button>
            )}
          </div>
        )}

        {/* Free OpenFoodFacts lookup when local estimator has no match */}
        {dishName.trim().length >= 3 && !estimate && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs">
            <span className="text-slate-500 dark:text-slate-400">
              No local match for &ldquo;{dishName}&rdquo;. Search free OpenFoodFacts or type kcal manually:
            </span>
            <button
              type="button"
              onClick={handleOpenFoodFactsSearch}
              disabled={offLoading}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-orange-500/15 text-orange-500 hover:bg-orange-500/25 font-semibold transition cursor-pointer disabled:opacity-50"
            >
              <Search className="w-3 h-3" /> {offLoading ? 'Searching...' : 'Estimate via OpenFoodFacts'}
            </button>
          </div>
        )}

        {offError && <p className="text-xs text-amber-500">{offError}</p>}

        {offResults.length > 0 && (
          <div className="space-y-1 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            <p className="text-[11px] font-semibold text-slate-400">
              OpenFoodFacts matches (per 100g — click to apply):
            </p>
            <div className="flex flex-wrap gap-1.5">
              {offResults.map((item, idx) => (
                <button
                  key={`${item.name}_${idx}`}
                  type="button"
                  onClick={() => applyOpenFoodFactsItem(item)}
                  className="text-xs px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-orange-500 transition cursor-pointer"
                >
                  {item.name} • {item.caloriesPer100g} kcal/100g
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setShowMacros((v) => !v)}
            className="text-xs text-slate-500 dark:text-slate-400 hover:text-orange-400 transition cursor-pointer"
          >
            {showMacros ? '− Hide optional macros' : '+ Edit Protein / Carbs / Fats (g)'}
          </button>
          <button
            type="submit"
            disabled={saving || effectiveCalories === ''}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold transition cursor-pointer disabled:opacity-50"
          >
            <Plus className="w-4 h-4" /> Log Dish
          </button>
        </div>

        {showMacros && (
          <div className="grid grid-cols-3 gap-2.5">
            <input
              type="number"
              min="0"
              step="0.5"
              placeholder={estimate ? `Protein (~${estimate.proteinG}g)` : 'Protein (g)'}
              value={proteinG}
              onChange={(e) => setProteinG(e.target.value)}
              className="px-3 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
            <input
              type="number"
              min="0"
              step="0.5"
              placeholder={estimate ? `Carbs (~${estimate.carbsG}g)` : 'Carbs (g)'}
              value={carbsG}
              onChange={(e) => setCarbsG(e.target.value)}
              className="px-3 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
            <input
              type="number"
              min="0"
              step="0.5"
              placeholder={estimate ? `Fats (~${estimate.fatsG}g)` : 'Fats (g)'}
              value={fatsG}
              onChange={(e) => setFatsG(e.target.value)}
              className="px-3 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
        )}
      </form>

      {/* Logged Meals List */}
      {meals.length > 0 ? (
        <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
          {meals.map((m) => (
            <div
              key={m.id}
              className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 text-sm"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-orange-500/15 text-orange-400">
                    {m.mealType}
                  </span>
                  <span className="font-medium truncate">{m.dishName}</span>
                  {m.portion && <span className="text-xs text-slate-400">({m.portion})</span>}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5 flex gap-2">
                  <span>{formatTimeShort(m.loggedAtISO)}</span>
                  {m.estimated && <span className="text-emerald-500">• Est.</span>}
                  {m.proteinG != null && <span>P: {m.proteinG}g</span>}
                  {m.carbsG != null && <span>C: {m.carbsG}g</span>}
                  {m.fatsG != null && <span>F: {m.fatsG}g</span>}
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="font-bold text-orange-400">{m.calories} kcal</span>
                <button
                  type="button"
                  onClick={() => handleDeleteMeal(m.id)}
                  className="text-slate-400 hover:text-rose-500 transition cursor-pointer"
                  title="Delete meal"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-slate-400 text-center py-2">
          No meals logged for this date yet.
        </p>
      )}
    </section>
  );
}
