import { useEffect, useState } from 'react';
import { cmToFeetInches, cmToInches, feetInchesToCm, inchesToCm } from '../utils/units';

const UNITS = [
  { id: 'cm', label: 'cm' },
  { id: 'in', label: 'in' },
  { id: 'ft_in', label: 'ft + in' },
];

export default function HeightInput({ heightCm, preferredUnit, onChange }) {
  const [unit, setUnit] = useState(preferredUnit || 'cm');
  const [cmVal, setCmVal] = useState(heightCm ? String(Number(heightCm).toFixed(1)) : '');
  const [inVal, setInVal] = useState(heightCm ? String(cmToInches(heightCm)) : '');
  const [ftVal, setFtVal] = useState(heightCm ? String(cmToFeetInches(heightCm).feet) : '');
  const [ftInVal, setFtInVal] = useState(heightCm ? String(cmToFeetInches(heightCm).inches) : '');

  useEffect(() => {
    if (preferredUnit) setUnit(preferredUnit);
  }, [preferredUnit]);

  const syncFromCm = (cm, nextUnit) => {
    setCmVal(cm ? String(Number(cm).toFixed(1)) : '');
    setInVal(cm ? String(cmToInches(cm)) : '');
    const fi = cmToFeetInches(cm);
    setFtVal(cm ? String(fi.feet) : '');
    setFtInVal(cm ? String(fi.inches) : '');
    onChange({ heightCm: cm || 0, preferredHeightUnit: nextUnit });
  };

  const handleUnitSwitch = (nextUnit) => {
    setUnit(nextUnit);
    const currentCm = Number(cmVal) || Number(heightCm) || 0;
    syncFromCm(currentCm, nextUnit);
  };

  const handleCmChange = (val) => {
    setCmVal(val);
    const num = Number(val);
    if (!Number.isNaN(num) && num >= 0) {
      setInVal(num ? String(cmToInches(num)) : '');
      const fi = cmToFeetInches(num);
      setFtVal(num ? String(fi.feet) : '');
      setFtInVal(num ? String(fi.inches) : '');
      onChange({ heightCm: num, preferredHeightUnit: unit });
    }
  };

  const handleInChange = (val) => {
    setInVal(val);
    const num = Number(val);
    if (!Number.isNaN(num) && num >= 0) {
      const cm = inchesToCm(num);
      setCmVal(cm ? String(cm.toFixed(1)) : '');
      const fi = cmToFeetInches(cm);
      setFtVal(cm ? String(fi.feet) : '');
      setFtInVal(cm ? String(fi.inches) : '');
      onChange({ heightCm: cm, preferredHeightUnit: unit });
    }
  };

  const handleFtInChange = (nextFt, nextIn) => {
    setFtVal(nextFt);
    setFtInVal(nextIn);
    const cm = feetInchesToCm(nextFt, nextIn);
    setCmVal(cm ? String(cm.toFixed(1)) : '');
    setInVal(cm ? String(cmToInches(cm)) : '');
    onChange({ heightCm: cm, preferredHeightUnit: unit });
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
          Height
        </label>
        <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5 border border-slate-200 dark:border-slate-700">
          {UNITS.map((u) => (
            <button
              key={u.id}
              type="button"
              onClick={() => handleUnitSwitch(u.id)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition cursor-pointer ${
                unit === u.id
                  ? 'bg-emerald-500 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {u.label}
            </button>
          ))}
        </div>
      </div>

      {unit === 'cm' && (
        <div className="relative">
          <input
            type="number"
            step="0.1"
            min="50"
            max="275"
            required
            placeholder="e.g. 175"
            value={cmVal}
            onChange={(e) => handleCmChange(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <span className="absolute right-3.5 top-2.5 text-xs text-slate-400">cm</span>
        </div>
      )}

      {unit === 'in' && (
        <div className="relative">
          <input
            type="number"
            step="0.1"
            min="20"
            max="108"
            required
            placeholder="e.g. 68.9"
            value={inVal}
            onChange={(e) => handleInChange(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <span className="absolute right-3.5 top-2.5 text-xs text-slate-400">in</span>
        </div>
      )}

      {unit === 'ft_in' && (
        <div className="grid grid-cols-2 gap-3">
          <div className="relative">
            <input
              type="number"
              min="2"
              max="8"
              required
              placeholder="5"
              value={ftVal}
              onChange={(e) => handleFtInChange(e.target.value, ftInVal)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <span className="absolute right-3.5 top-2.5 text-xs text-slate-400">ft</span>
          </div>
          <div className="relative">
            <input
              type="number"
              step="0.5"
              min="0"
              max="11.9"
              required
              placeholder="9"
              value={ftInVal}
              onChange={(e) => handleFtInChange(ftVal, e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <span className="absolute right-3.5 top-2.5 text-xs text-slate-400">in</span>
          </div>
        </div>
      )}

      {Number(cmVal) > 0 && (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Stored internally as <span className="font-mono font-medium">{Number(cmVal).toFixed(1)} cm</span>
        </p>
      )}
    </div>
  );
}
