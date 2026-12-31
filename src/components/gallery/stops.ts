import type { Artwork } from "@/data/artworks";

type Size = [number, number, number];

/** What the one wall becomes for a work: a slab the size of the painting, or the plinth under a sculpture. */
export function stopFor(a: Artwork) {
  const [w, h] = a.photo?.size ?? [a.widthM, a.heightM];
  const wall: Size = a.cutout?.plinth ?? [w, h, Math.min(0.4, w * 0.08)];
  return { wall, w, h, base: a.cutout ? a.cutout.plinth[1] : 0 };
}
export type Stop = ReturnType<typeof stopFor>;

const clamp = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x));
/** Sizes change by ratio, which the eye reads as one steady zoom. */
const ratio = (a: number, b: number, t: number) => a * (b / a) ** t;

/** The wall and framing at position x, where whole numbers are works and the middle of each gap is the change. */
export function blend(stops: Stop[], x: number) {
  const from = Math.min(Math.max(Math.floor(x), 0), stops.length - 1);
  const to = Math.min(from + 1, stops.length - 1);
  const t = smooth((x - from - 0.2) / 0.6);
  const a = stops[from];
  const b = stops[to];
  return {
    from,
    t,
    wall: a.wall.map((v, i) => ratio(v, b.wall[i], t)) as Size,
    w: ratio(a.w, b.w, t),
    h: ratio(a.h, b.h, t),
    base: a.base + (b.base - a.base) * t,
  };
}

/** How much of work i is showing, 0 to 1. A painting stays until the next one covers it; a sculpture makes way first. */
export function showing(works: Artwork[], i: number, from: number, t: number) {
  const early = smooth(t * 2);
  const late = smooth(t * 2 - 1);
  const cut = !!works[i].cutout;
  if (i === from) return cut || works[i + 1]?.cutout ? 1 - early : 1;
  if (i === from + 1) return cut || works[from].cutout ? late : t;
  return 0;
}
