const CM_PER_INCH = 2.54;
const INCHES_PER_FOOT = 12;

export function cmToInches(cm) {
  if (cm == null || Number.isNaN(Number(cm))) return '';
  return Number((Number(cm) / CM_PER_INCH).toFixed(1));
}

export function inchesToCm(inches) {
  if (inches == null || Number.isNaN(Number(inches))) return 0;
  return Number((Number(inches) * CM_PER_INCH).toFixed(2));
}

export function cmToFeetInches(cm) {
  if (cm == null || Number.isNaN(Number(cm))) return { feet: '', inches: '' };
  const totalInches = Number(cm) / CM_PER_INCH;
  let feet = Math.floor(totalInches / INCHES_PER_FOOT);
  let inches = Number((totalInches - feet * INCHES_PER_FOOT).toFixed(1));
  if (inches >= INCHES_PER_FOOT) {
    feet += 1;
    inches = 0;
  }
  return { feet, inches };
}

export function feetInchesToCm(feet, inches) {
  const f = Number(feet) || 0;
  const i = Number(inches) || 0;
  return Number(((f * INCHES_PER_FOOT + i) * CM_PER_INCH).toFixed(2));
}

export function formatHeight(heightCm, unit = 'cm') {
  if (!heightCm || heightCm <= 0) return '—';
  if (unit === 'in') {
    return `${cmToInches(heightCm)} in`;
  }
  if (unit === 'ft_in') {
    const { feet, inches } = cmToFeetInches(heightCm);
    return `${feet} ft ${inches} in`;
  }
  return `${Number(heightCm).toFixed(1)} cm`;
}
