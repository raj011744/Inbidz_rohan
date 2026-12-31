export type Unit = "m" | "cm" | "ft";
export const units: { id: Unit; label: string; name: string }[] = [
  { id: "m", label: "m", name: "Metres" },
  { id: "cm", label: "cm", name: "Centimetres" },
  { id: "ft", label: "ft", name: "Feet" },
];
const perMetre: Record<Unit, number> = { m: 1, cm: 100, ft: 1 / 0.3048 };
const digits: Record<Unit, number> = { m: 2, cm: 0, ft: 2 };

export const toUnit = (metres: number, u: Unit) => Number((metres * perMetre[u]).toFixed(digits[u]));
export const fromUnit = (value: number, u: Unit) => value / perMetre[u];
export const format = (metres: number, u: Unit) => `${toUnit(metres, u)} ${u}`;
export const formatSize = (w: number, h: number, u: Unit) => `${toUnit(w, u)} × ${toUnit(h, u)} ${u}`;
export const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), Math.max(lo, hi));
