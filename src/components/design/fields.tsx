"use client";

import { useId, useState, type ReactNode } from "react";
import { clamp, fromUnit, toUnit, type Unit } from "@/lib/units";

/** A length in metres, typed in the visitor's unit. Commits on blur or Enter so half-typed numbers do not jump the scene. */
export function LengthField({
  label,
  value,
  unit,
  min,
  max,
  onChange,
  slider,
}: {
  label: string;
  value: number;
  unit: Unit;
  min: number;
  max: number;
  onChange: (metres: number) => void;
  slider?: boolean;
}) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const commit = () => {
    const n = Number.parseFloat((draft ?? "").replace(",", "."));
    if (Number.isFinite(n)) onChange(clamp(fromUnit(n, unit), min, max));
    setDraft(null);
  };
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-[0.95rem] text-stone">
        {label}
      </label>
      <div className="flex items-center border border-seam bg-basalt focus-within:border-stone">
        <input
          id={id}
          inputMode="decimal"
          autoComplete="off"
          className="min-h-11 w-full min-w-0 bg-transparent px-3 text-ivory"
          value={draft ?? String(toUnit(value, unit))}
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => draft !== null && commit()}
          onKeyDown={(e) => e.key === "Enter" && commit()}
        />
        <span className="px-3 text-stone">{unit}</span>
      </div>
      {slider && (
        <input
          type="range"
          aria-label={`${label} slider`}
          aria-valuetext={`${toUnit(value, unit)} ${unit}`}
          className="mt-3 h-6 w-full"
          min={min}
          max={max}
          step={0.05}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
        />
      )}
    </div>
  );
}

export function Choice<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { id: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-[0.95rem] text-stone">{label}</legend>
      <div className="flex flex-wrap gap-1.5">
        {options.map((o) => (
          <button key={o.id} type="button" className="seg" aria-pressed={o.id === value} onClick={() => onChange(o.id)}>
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex min-h-11 items-center gap-3">
      <input type="checkbox" className="size-5" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

export function Slider({ label, value, min, max, onChange, disabled }: { label: string; value: number; min: number; max: number; disabled?: boolean; onChange: (v: number) => void }) {
  return (
    <label className="block text-[0.95rem] text-stone">
      {label}
      <input type="range" className="mt-1 h-6 w-full disabled:opacity-40" min={min} max={max} step={0.01} value={value} disabled={disabled} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

export function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-5 border-b border-seam px-5 py-7 last:border-0">
      <h2 className="text-2xl">{title}</h2>
      {children}
    </section>
  );
}
