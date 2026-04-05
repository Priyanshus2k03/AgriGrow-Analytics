import React from 'react';

// --- Shared Slider ---
interface SliderProps {
  label: string;
  field: string;
  min: number;
  max: number;
  step: number;
  value: number;
  unit?: string;
  onChange: (val: number) => void;
  hint?: string;
}

export function SliderInput({ label, field, min, max, step, value, unit, onChange, hint }: SliderProps) {
  // Format large numbers with commas if unit isn't provided or it's a large value (like Area)
  const displayValue = value >= 1000 ? value.toLocaleString() : value;

  return (
    <div className="flex flex-col gap-2 p-3 bg-black/20 rounded-xl border border-ag-card-border mb-4">
      <div className="flex justify-between items-center text-sm">
        <label className="font-semibold text-ag-text">{label}</label>
        <span className="font-mono text-ag-accent">
          {displayValue} {unit || ''}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
      />
      <div className="flex justify-between text-xs text-ag-text-muted mt-1 font-mono">
        <span>{min.toLocaleString()}</span>
        <span>{max.toLocaleString()}</span>
      </div>
      {hint && <p className="text-xs text-ag-text-muted mt-1">{hint}</p>}
    </div>
  );
}

// --- Shared Select ---
interface SelectProps {
  label: string;
  field: string;
  value: string;
  options: string[] | {label: string, value: string}[];
  onChange: (val: string) => void;
}

export function SelectInput({ label, field, value, options, onChange }: SelectProps) {
  return (
    <div className="flex flex-col gap-2 p-3 bg-black/20 rounded-xl border border-ag-card-border mb-4">
      <label className="font-semibold text-ag-text text-sm">{label}</label>
      <select
        className="ag-select"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((opt, idx) => {
          const val = typeof opt === 'string' ? opt : opt.value;
          const displayLabel = typeof opt === 'string' ? opt : opt.label;
          return (
            <option key={idx} value={val}>
              {displayLabel}
            </option>
          );
        })}
      </select>
    </div>
  );
}
