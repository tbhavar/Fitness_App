// 100% Free Client-Side Calorie & Macro Estimator (IFCT/NIN India + USDA reference averages)
// Values are per 1 standard serving (or per 100g/100ml when unitWeightG is used).

const FOOD_DB = [
  // Rotis, Breads & Rice
  { keys: ['phulka', 'fulka', 'roti', 'chapati', 'chapathi'], unit: 'piece', unitG: 35, kcal: 85, p: 2.8, c: 17, f: 0.6 },
  { keys: ['ghee roti', 'butter roti'], unit: 'piece', unitG: 40, kcal: 120, p: 2.8, c: 17, f: 4.5 },
  { keys: ['aloo paratha', 'alu paratha'], unit: 'piece', unitG: 120, kcal: 290, p: 6, c: 42, f: 11 },
  { keys: ['paneer paratha'], unit: 'piece', unitG: 130, kcal: 330, p: 11, c: 38, f: 14 },
  { keys: ['gobi paratha', 'methi paratha'], unit: 'piece', unitG: 110, kcal: 260, p: 6, c: 36, f: 10 },
  { keys: ['paratha', 'plain paratha', 'lachha paratha'], unit: 'piece', unitG: 90, kcal: 240, p: 5, c: 34, f: 9 },
  { keys: ['butter naan', 'garlic naan'], unit: 'piece', unitG: 95, kcal: 310, p: 8, c: 48, f: 9 },
  { keys: ['naan', 'tandoori roti'], unit: 'piece', unitG: 85, kcal: 250, p: 7.5, c: 46, f: 4 },
  { keys: ['puri', 'poori'], unit: 'piece', unitG: 30, kcal: 105, p: 2, c: 13, f: 5 },
  { keys: ['bhatura'], unit: 'piece', unitG: 80, kcal: 270, p: 5.5, c: 36, f: 11 },
  { keys: ['brown bread', 'whole wheat bread'], unit: 'slice', unitG: 30, kcal: 75, p: 3, c: 14, f: 1 },
  { keys: ['bread', 'white bread', 'toast'], unit: 'slice', unitG: 28, kcal: 75, p: 2.2, c: 14, f: 1 },
  { keys: ['chicken biryani'], unit: 'plate', unitG: 300, kcal: 480, p: 26, c: 54, f: 17 },
  { keys: ['veg biryani', 'egg biryani'], unit: 'plate', unitG: 280, kcal: 390, p: 11, c: 56, f: 13 },
  { keys: ['biryani'], unit: 'plate', unitG: 300, kcal: 440, p: 18, c: 55, f: 15 },
  { keys: ['jeera rice', 'pulao', 'fried rice'], unit: 'katori', unitG: 160, kcal: 220, p: 4.5, c: 36, f: 6 },
  { keys: ['brown rice'], unit: 'katori', unitG: 150, kcal: 165, p: 3.8, c: 34, f: 1.4 },
  { keys: ['rice', 'steamed rice', 'white rice', 'chawal'], unit: 'katori', unitG: 150, kcal: 180, p: 3.5, c: 39, f: 0.5 },
  { keys: ['khichdi', 'moong dal khichdi'], unit: 'bowl', unitG: 220, kcal: 260, p: 9, c: 42, f: 6 },

  // Dals, Legumes & Curries
  { keys: ['dal makhani'], unit: 'katori', unitG: 160, kcal: 280, p: 9, c: 24, f: 16 },
  { keys: ['dal tadka', 'dal fry', 'toor dal', 'moong dal', 'masoor dal', 'dal'], unit: 'katori', unitG: 150, kcal: 150, p: 7.5, c: 20, f: 4.5 },
  { keys: ['sambar', 'sambhar'], unit: 'katori', unitG: 150, kcal: 110, p: 4.5, c: 16, f: 3 },
  { keys: ['rasam'], unit: 'katori', unitG: 150, kcal: 55, p: 1.5, c: 8, f: 1.8 },
  { keys: ['rajma', 'rajma masala'], unit: 'katori', unitG: 160, kcal: 210, p: 9, c: 28, f: 6 },
  { keys: ['chole', 'chana masala', 'chana'], unit: 'katori', unitG: 160, kcal: 220, p: 8.5, c: 29, f: 7.5 },
  { keys: ['kadhi', 'kadhi pakora'], unit: 'katori', unitG: 160, kcal: 190, p: 5, c: 18, f: 11 },
  { keys: ['paneer bhurji'], unit: 'katori', unitG: 150, kcal: 295, p: 16, c: 7, f: 22 },
  { keys: ['palak paneer'], unit: 'katori', unitG: 160, kcal: 245, p: 12, c: 9, f: 18 },
  { keys: ['shahi paneer', 'paneer butter masala', 'kadai paneer', 'matar paneer'], unit: 'katori', unitG: 160, kcal: 310, p: 12, c: 12, f: 24 },
  { keys: ['aloo gobi', 'aloo gobhi'], unit: 'katori', unitG: 150, kcal: 160, p: 3.5, c: 20, f: 7 },
  { keys: ['bhindi', 'bhindi masala'], unit: 'katori', unitG: 140, kcal: 145, p: 3, c: 13, f: 9 },
  { keys: ['baingan bharta'], unit: 'katori', unitG: 150, kcal: 135, p: 2.5, c: 12, f: 8.5 },
  { keys: ['mix veg', 'sabzi', 'sabji'], unit: 'katori', unitG: 150, kcal: 150, p: 3.5, c: 16, f: 8 },
  { keys: ['butter chicken'], unit: 'katori', unitG: 180, kcal: 350, p: 24, c: 10, f: 24 },
  { keys: ['tandoori chicken'], unit: 'piece', unitG: 150, kcal: 220, p: 28, c: 3, f: 10 },
  { keys: ['chicken curry', 'chicken masala'], unit: 'katori', unitG: 180, kcal: 280, p: 25, c: 8, f: 16 },
  { keys: ['egg curry'], unit: 'katori', unitG: 180, kcal: 240, p: 14, c: 9, f: 16 },
  { keys: ['fish curry'], unit: 'katori', unitG: 180, kcal: 230, p: 22, c: 7, f: 12 },

  // Breakfast & Snacks
  { keys: ['poha', 'kanda poha'], unit: 'plate', unitG: 180, kcal: 250, p: 4.5, c: 44, f: 6 },
  { keys: ['upma'], unit: 'plate', unitG: 180, kcal: 240, p: 5.5, c: 38, f: 7 },
  { keys: ['idli'], unit: 'piece', unitG: 45, kcal: 65, p: 2, c: 13, f: 0.4 },
  { keys: ['masala dosa'], unit: 'piece', unitG: 180, kcal: 360, p: 7.5, c: 54, f: 12 },
  { keys: ['plain dosa', 'dosa', 'rava dosa'], unit: 'piece', unitG: 110, kcal: 190, p: 4.5, c: 31, f: 5 },
  { keys: ['uttapam'], unit: 'piece', unitG: 140, kcal: 230, p: 6, c: 38, f: 6 },
  { keys: ['medu vada', 'vada'], unit: 'piece', unitG: 50, kcal: 145, p: 3.5, c: 15, f: 8 },
  { keys: ['samosa'], unit: 'piece', unitG: 90, kcal: 260, p: 4.5, c: 32, f: 13 },
  { keys: ['dhokla', 'khaman'], unit: 'piece', unitG: 40, kcal: 65, p: 2.5, c: 10, f: 1.6 },
  { keys: ['besan chilla', 'moong dal chilla', 'chilla'], unit: 'piece', unitG: 75, kcal: 145, p: 6.5, c: 18, f: 5 },
  { keys: ['oats', 'oatmeal', 'masala oats'], unit: 'bowl', unitG: 200, kcal: 210, p: 7, c: 35, f: 4.5 },
  { keys: ['muesli'], unit: 'bowl', unitG: 60, kcal: 225, p: 5.5, c: 42, f: 3.5 },
  { keys: ['cornflakes'], unit: 'bowl', unitG: 40, kcal: 150, p: 3, c: 33, f: 0.5 },
  { keys: ['maggi', 'noodles'], unit: 'pack', unitG: 70, kcal: 310, p: 6.5, c: 44, f: 12 },
  { keys: ['veg sandwich', 'sandwich'], unit: 'piece', unitG: 140, kcal: 260, p: 7, c: 36, f: 9 },
  { keys: ['sprouts', 'moong sprouts'], unit: 'bowl', unitG: 100, kcal: 110, p: 8, c: 18, f: 0.6 },
  { keys: ['salad', 'green salad'], unit: 'bowl', unitG: 150, kcal: 45, p: 1.8, c: 9, f: 0.4 },

  // Eggs, Dairy & Protein
  { keys: ['egg white', 'egg whites'], unit: 'piece', unitG: 33, kcal: 17, p: 3.6, c: 0.2, f: 0.1 },
  { keys: ['omelette', 'omelet'], unit: 'serving', unitG: 110, kcal: 185, p: 12, c: 2, f: 14 },
  { keys: ['boiled egg', 'egg', 'eggs', 'anda'], unit: 'piece', unitG: 50, kcal: 75, p: 6.3, c: 0.6, f: 5.2 },
  { keys: ['grilled chicken', 'chicken breast'], unit: 'serving', unitG: 150, kcal: 245, p: 45, c: 0, f: 5.5 },
  { keys: ['paneer', 'raw paneer'], unit: 'serving', unitG: 100, kcal: 265, p: 18, c: 3, f: 20 },
  { keys: ['tofu'], unit: 'serving', unitG: 100, kcal: 85, p: 9, c: 2, f: 4.8 },
  { keys: ['curd', 'dahi', 'yogurt', 'raita'], unit: 'katori', unitG: 150, kcal: 95, p: 5.2, c: 7.5, f: 4.8 },
  { keys: ['buttermilk', 'chaas'], unit: 'glass', unitG: 250, kcal: 50, p: 2.5, c: 4.5, f: 2.2 },
  { keys: ['lassi', 'sweet lassi'], unit: 'glass', unitG: 250, kcal: 185, p: 5.5, c: 28, f: 5.5 },
  { keys: ['milk', 'toned milk', 'cow milk'], unit: 'glass', unitG: 250, kcal: 150, p: 8, c: 12, f: 7.5 },
  { keys: ['whey protein', 'protein shake', 'whey'], unit: 'scoop', unitG: 32, kcal: 120, p: 24, c: 3, f: 1.5 },

  // Beverages
  { keys: ['masala chai', 'chai', 'milk tea', 'tea'], unit: 'cup', unitG: 150, kcal: 75, p: 2, c: 10, f: 2.8 },
  { keys: ['black coffee', 'espresso', 'americano'], unit: 'cup', unitG: 180, kcal: 5, p: 0.3, c: 0.5, f: 0 },
  { keys: ['coffee', 'milk coffee', 'cappuccino', 'latte'], unit: 'cup', unitG: 180, kcal: 90, p: 3.5, c: 10, f: 3.5 },
  { keys: ['green tea'], unit: 'cup', unitG: 200, kcal: 2, p: 0, c: 0, f: 0 },
  { keys: ['coconut water', 'nariyal pani'], unit: 'glass', unitG: 250, kcal: 48, p: 1.7, c: 9, f: 0.5 },

  // Fruits, Nuts & Sweets
  { keys: ['banana', 'kela'], unit: 'piece', unitG: 115, kcal: 105, p: 1.3, c: 27, f: 0.4 },
  { keys: ['apple', 'seb'], unit: 'piece', unitG: 150, kcal: 80, p: 0.4, c: 21, f: 0.3 },
  { keys: ['mango', 'aam'], unit: 'piece', unitG: 200, kcal: 135, p: 1.5, c: 34, f: 0.8 },
  { keys: ['orange', 'santra'], unit: 'piece', unitG: 130, kcal: 62, p: 1.2, c: 15, f: 0.2 },
  { keys: ['papaya'], unit: 'bowl', unitG: 150, kcal: 65, p: 0.7, c: 16, f: 0.4 },
  { keys: ['watermelon'], unit: 'bowl', unitG: 200, kcal: 60, p: 1.2, c: 15, f: 0.3 },
  { keys: ['almonds', 'almond', 'badam'], unit: 'piece', unitG: 1.2, kcal: 7, p: 0.25, c: 0.25, f: 0.6 },
  { keys: ['walnuts', 'walnut', 'akhrot'], unit: 'piece', unitG: 4, kcal: 26, p: 0.6, c: 0.5, f: 2.6 },
  { keys: ['peanuts', 'moongfali'], unit: 'handful', unitG: 30, kcal: 170, p: 7.5, c: 5, f: 14 },
  { keys: ['peanut butter'], unit: 'tbsp', unitG: 16, kcal: 95, p: 4, c: 3, f: 8 },
  { keys: ['dates', 'date', 'khajoor'], unit: 'piece', unitG: 8, kcal: 23, p: 0.2, c: 6, f: 0 },
  { keys: ['ghee'], unit: 'tsp', unitG: 5, kcal: 45, p: 0, c: 0, f: 5 },
  { keys: ['gulab jamun'], unit: 'piece', unitG: 50, kcal: 165, p: 2, c: 26, f: 6 },
  { keys: ['laddoo', 'laddu', 'besan ladoo'], unit: 'piece', unitG: 45, kcal: 195, p: 3.5, c: 24, f: 9.5 },
  { keys: ['ice cream'], unit: 'scoop', unitG: 70, kcal: 145, p: 2.5, c: 17, f: 7.5 },
];

const WORD_NUMBERS = {
  half: 0.5,
  quarter: 0.25,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
};

function parseQuantity(segment) {
  const lower = segment.toLowerCase().trim();

  // Check explicit weight/volume in grams or ml (e.g. "150g", "200 ml")
  const gramMatch = lower.match(/(\d+(?:\.\d+)?)\s*(g|gm|gms|grams|ml)\b/);
  if (gramMatch) {
    return { type: 'grams', amount: Number(gramMatch[1]) };
  }

  // Check fraction like "1/2"
  const fracMatch = lower.match(/\b(\d+)\s*\/\s*(\d+)\b/);
  if (fracMatch && Number(fracMatch[2]) !== 0) {
    return { type: 'servings', amount: Number(fracMatch[1]) / Number(fracMatch[2]) };
  }

  // Check leading or inline number like "2 phulkas" or "1.5 katori"
  const numMatch = lower.match(/\b(\d+(?:\.\d+)?)\b/);
  if (numMatch) {
    return { type: 'servings', amount: Number(numMatch[1]) };
  }

  for (const [word, val] of Object.entries(WORD_NUMBERS)) {
    if (new RegExp(`\\b${word}\\b`).test(lower)) {
      return { type: 'servings', amount: val };
    }
  }

  return { type: 'servings', amount: 1 };
}

function findBestFoodMatch(segment) {
  const lower = segment.toLowerCase();
  let best = null;
  let bestLen = 0;

  for (const item of FOOD_DB) {
    for (const key of item.keys) {
      if (lower.includes(key) && key.length > bestLen) {
        best = item;
        bestLen = key.length;
      }
    }
  }
  return best;
}

/**
 * Estimates calories and macros from a free-text dish string (and optional portion string).
 * Supports compound dishes like "2 Phulkas + 1 Katori Dal Tadka".
 */
export function estimateMealNutrition(dishText, portionText = '') {
  const combined = [dishText, portionText].filter(Boolean).join(' ').trim();
  if (!combined) return null;

  const segments = dishText
    .split(/\+|,|&|\band\b/i)
    .map((s) => s.trim())
    .filter(Boolean);

  if (segments.length === 0) return null;

  let totalKcal = 0;
  let totalP = 0;
  let totalC = 0;
  let totalF = 0;
  const matchedItems = [];

  for (let idx = 0; idx < segments.length; idx += 1) {
    const seg = segments[idx];
    const match = findBestFoodMatch(seg);
    if (!match) continue;

    // Use portionText as fallback quantity hint if single segment has no explicit qty
    const qtyInput =
      segments.length === 1 && !/\d|half|one|two|three|four/i.test(seg) && portionText
        ? `${portionText} ${seg}`
        : seg;

    const qty = parseQuantity(qtyInput);
    const factor =
      qty.type === 'grams' && match.unitG > 0 ? qty.amount / match.unitG : qty.amount;

    const kcal = Math.round(match.kcal * factor);
    const p = Number((match.p * factor).toFixed(1));
    const c = Number((match.c * factor).toFixed(1));
    const f = Number((match.f * factor).toFixed(1));

    totalKcal += kcal;
    totalP += p;
    totalC += c;
    totalF += f;
    matchedItems.push({
      label: seg,
      kcal,
      p,
      c,
      f,
    });
  }

  if (matchedItems.length === 0) return null;

  return {
    calories: Math.round(totalKcal),
    proteinG: Number(totalP.toFixed(1)),
    carbsG: Number(totalC.toFixed(1)),
    fatsG: Number(totalF.toFixed(1)),
    matchedItems,
  };
}

/**
 * Free fallback lookup via OpenFoodFacts (no API key required) for packaged/global foods.
 */
export async function lookupOpenFoodFacts(query) {
  const q = (query || '').trim();
  if (!q) return [];
  const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(
    q
  )}&search_simple=1&action=process&json=1&page_size=5`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('OpenFoodFacts lookup failed.');
  const data = await res.json();
  return (data.products || [])
    .filter((p) => p.product_name && p.nutriments?.['energy-kcal_100g'] != null)
    .slice(0, 4)
    .map((p) => ({
      name: p.product_name,
      caloriesPer100g: Math.round(Number(p.nutriments['energy-kcal_100g']) || 0),
      proteinPer100g: Number((Number(p.nutriments.proteins_100g) || 0).toFixed(1)),
      carbsPer100g: Number((Number(p.nutriments.carbohydrates_100g) || 0).toFixed(1)),
      fatsPer100g: Number((Number(p.nutriments.fat_100g) || 0).toFixed(1)),
    }));
}
