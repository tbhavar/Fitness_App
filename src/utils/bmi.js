export function calculateBMI(weightKg, heightCm) {
  const w = Number(weightKg);
  const h = Number(heightCm);
  if (!w || !h || w <= 0 || h <= 0) return null;
  const heightM = h / 100;
  return Number((w / (heightM * heightM)).toFixed(1));
}

export function getBMICategory(bmi) {
  if (bmi == null || Number.isNaN(bmi)) {
    return {
      label: 'No Data',
      color: 'text-slate-400',
      badgeBg: 'bg-slate-500/15 text-slate-400 border-slate-500/30',
      barColor: 'bg-slate-500',
      range: '—',
    };
  }
  if (bmi < 18.5) {
    return {
      label: 'Underweight',
      color: 'text-sky-400',
      badgeBg: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
      barColor: 'bg-sky-400',
      range: '< 18.5',
    };
  }
  if (bmi < 25) {
    return {
      label: 'Normal',
      color: 'text-emerald-400',
      badgeBg: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
      barColor: 'bg-emerald-400',
      range: '18.5 – 24.9',
    };
  }
  if (bmi < 30) {
    return {
      label: 'Overweight',
      color: 'text-amber-400',
      badgeBg: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
      barColor: 'bg-amber-400',
      range: '25.0 – 29.9',
    };
  }
  return {
    label: 'Obese',
    color: 'text-rose-400',
    badgeBg: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
    barColor: 'bg-rose-400',
    range: '≥ 30.0',
  };
}
