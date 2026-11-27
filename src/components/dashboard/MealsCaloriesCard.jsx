import { useState } from 'react';
import { Flame, Plus, Sparkles, Trash2, Utensils } from 'lucide-react';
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
  const [calories, setCalories] = useState('');
  const [proteinG, setProteinG] = useState('');
  const [carbsG, setCarbsG] = useState('');
  const [fatsG, setFatsG] = useState('');
  const [showMacros, setShowMacros] = useState(false);
  const [saving, setSaving] = useState(false);

  const meals = log?.meals || [];
  const totalCalories = meals.reduce((sum, m) => sum + (Number(m.calories) || 0), 0);
  const totalProtein = meals.reduce((sum, m) => sum + (Number(m.proteinG) || 0), 0);
  const targetCalories = profile?.targetCalories || 2000;
  const pct = Math.min(100, Math.round((totalCalories / targetCalories) * 100));

  const handleAddMeal = async (e) => {
    e.preventDefault();
    if (!dishName.trim() || calories === '') return;
    setSaving(true);
    try {
      const entry = {
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        mealType,
        dishName: dishName.trim(),
        portion: portion.trim() || '1 serving',
        calories: Number(calories) || 0,
        proteinG: proteinG !== '' ? Number(proteinG) : null,
        carbsG: carbsG !== '' ? Number(carbsG) : null,
        fatsG: fatsG !== '' ? Number(fatsG) : null,
        loggedAtISO: new Date().toISOString(),
      };
      await onUpdateLog(dateKey, (curr) => ({
        ...curr,
        meals: [...(curr.meals || []), entry],
      }));
      setDishName('');
      setPortion('');
      setCalories('');
      setProteinG('');
      setCarbsG('');
      setFatsG('');
    } finally {
      setSaving(false);
    }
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
            <h3 className="font-semibold text-base">Indian Dishes &amp; Calorie Intake</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Target: {targetCalories} kcal {totalProtein > 0 ? `• Protein: ${totalProtein}g` : ''}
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

      {/* Manual Meal Entry Form */}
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
            placeholder="e.g. 2 Phulkas + 1 Katori Dal Tadka / Poha / Paneer Bhurji"
            value={dishName}
            onChange={(e) => setDishName(e.target.value)}
            className="sm:col-span-5 px-3 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
          <input
            type="text"
            placeholder="Portion (e.g. 1 plate)"
            value={portion}
            onChange={(e) => setPortion(e.target.value)}
            className="sm:col-span-2 px-3 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
          <input
            type="number"
            required
            min="0"
            max="5000"
            placeholder="kcal *"
            value={calories}
            onChange={(e) => setCalories(e.target.value)}
            className="sm:col-span-2 px-3 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setShowMacros((v) => !v)}
            className="text-xs text-slate-500 dark:text-slate-400 hover:text-orange-400 transition cursor-pointer"
          >
            {showMacros ? '− Hide optional macros' : '+ Add Protein / Carbs / Fats (g)'}
          </button>
          <button
            type="submit"
            disabled={saving}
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
              placeholder="Protein (g)"
              value={proteinG}
              onChange={(e) => setProteinG(e.target.value)}
              className="px-3 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
            <input
              type="number"
              min="0"
              step="0.5"
              placeholder="Carbs (g)"
              value={carbsG}
              onChange={(e) => setCarbsG(e.target.value)}
              className="px-3 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
            <input
              type="number"
              min="0"
              step="0.5"
              placeholder="Fats (g)"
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
