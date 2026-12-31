import { create } from "zustand";
import { artworks, type Artwork } from "@/data/artworks";
import type { Crop } from "@/lib/crop";
import { clamp, formatSize, type Unit } from "@/lib/units";
import { finishes, type Finish } from "../three/finishes";

export const limits = { wallW: [1, 20], wallH: [1.5, 12], depth: [2, 15], panel: [0.15, 20] } as const;

export type Source = {
  id: string;
  name: string;
  url: string;
  aspect: number;
  /** Set for a visitor's own image; the pixels stay in this tab. */
  canvas?: HTMLCanvasElement;
  work?: Artwork;
};
export type Panel = {
  id: number;
  source: string | null;
  /** Centre of the panel in metres: x from the wall's centre, y from the floor. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** When true, resizing keeps the panel's proportions. */
  locked: boolean;
  crop: Crop;
};
export type Space = "room" | "wall";
export type Layout = "mounted" | "mural";
export type Lighting = "gallery" | "daylight" | "evening";

const crop: Crop = { zoom: 1, x: 0.5, y: 0.5 };
const initial = () => ({
  space: null as Space | null,
  unit: "m" as Unit,
  wallW: 5,
  wallH: 3,
  depth: 5,
  wallColor: "#a89d8c",
  floor: "wood" as "wood" | "stone" | "concrete",
  furnished: true,
  person: true,
  dims: true,
  lighting: "gallery" as Lighting,
  layout: "mounted" as Layout,
  finish: "canvas" as Finish,
  sources: artworks.map((a): Source => ({ id: a.id, name: a.title, url: a.src, aspect: a.widthM / a.heightM, work: a })),
  panels: [{ id: 1, source: null, x: 0, y: 1.7, w: 1.8, h: 1.2, locked: true, crop }] as Panel[],
  muralCrop: crop,
  muralSource: null as string | null,
  selected: 1 as number | null,
  view: 0,
});
export type Design = ReturnType<typeof initial>;

type Actions = {
  set: (d: Partial<Design>) => void;
  setWall: (w: number, h: number) => void;
  updatePanel: (id: number, d: Partial<Panel>) => void;
  addPanel: () => void;
  removePanel: (id: number) => void;
  useSource: (id: string) => void;
  addSource: (s: Source) => void;
  reset: () => void;
};

/** Keeps a panel inside the wall. Size is limited first (keeping proportions when locked), then position. */
export function fitPanel(p: Panel, wallW: number, wallH: number): Panel {
  let { w, h } = p;
  if (p.locked) {
    const k = Math.min(1, wallW / w, wallH / h);
    w *= k;
    h *= k;
  } else {
    w = clamp(w, limits.panel[0], wallW);
    h = clamp(h, limits.panel[0], wallH);
  }
  return { ...p, w, h, x: clamp(p.x, (w - wallW) / 2, (wallW - w) / 2), y: clamp(p.y, h / 2, wallH - h / 2) };
}

export const useDesign = create<Design & Actions>((set) => ({
  ...initial(),
  set: (d) => set(d),
  setWall: (w, h) =>
    set((s) => {
      const wallW = clamp(w, ...limits.wallW);
      const wallH = clamp(h, ...limits.wallH);
      return { wallW, wallH, panels: s.panels.map((p) => fitPanel(p, wallW, wallH)) };
    }),
  updatePanel: (id, d) =>
    set((s) => ({ panels: s.panels.map((p) => (p.id === id ? fitPanel({ ...p, ...d }, s.wallW, s.wallH) : p)) })),
  addPanel: () =>
    set((s) => {
      const id = Math.max(0, ...s.panels.map((p) => p.id)) + 1;
      const last = s.panels.at(-1);
      let w = last?.w ?? Math.min(1.2, s.wallW);
      let h = last?.h ?? Math.min(0.8, s.wallH);
      let x = 0;
      if (last) {
        // Beside the existing panels, on the side with more room, scaled down if that room is tight.
        const right = Math.max(...s.panels.map((p) => p.x + p.w / 2)) + 0.15;
        const left = Math.min(...s.panels.map((p) => p.x - p.w / 2)) - 0.15;
        const room = Math.max(s.wallW / 2 - right, left + s.wallW / 2);
        const k = room >= 0.3 ? Math.min(1, room / w) : 1;
        w *= k;
        h *= k;
        x = s.wallW / 2 - right >= left + s.wallW / 2 ? right + w / 2 : left - w / 2;
      }
      const panel: Panel = { id, source: last?.source ?? null, x, y: last?.y ?? 1.6, w, h, locked: true, crop };
      return { panels: [...s.panels, fitPanel(panel, s.wallW, s.wallH)], selected: id };
    }),
  removePanel: (id) =>
    set((s) => {
      const panels = s.panels.filter((p) => p.id !== id);
      return { panels, selected: panels.at(-1)?.id ?? null };
    }),
  useSource: (id) =>
    set((s) => {
      if (s.layout === "mural") return { muralSource: id, muralCrop: crop };
      const src = s.sources.find((x) => x.id === id);
      const target = s.panels.find((p) => p.id === s.selected);
      if (!src || !target) return {};
      // Take the image's own proportions at the same area, or a portfolio work's real size.
      const area = Math.sqrt(target.w * target.h);
      const w = src.work?.widthM ?? area * Math.sqrt(src.aspect);
      const h = src.work?.heightM ?? area / Math.sqrt(src.aspect);
      const next = fitPanel({ ...target, source: id, w, h, locked: true, crop }, s.wallW, s.wallH);
      return { panels: s.panels.map((p) => (p.id === target.id ? next : p)) };
    }),
  addSource: (src) => set((s) => ({ sources: [...s.sources, src] })),
  reset: () => set(initial()),
}));

/** Plain-text description of the design for the enquiry. */
export function describe(s: Design) {
  const name = (id: string | null) => s.sources.find((x) => x.id === id);
  const label = (id: string | null) => {
    const src = name(id);
    if (!src) return "artwork not chosen";
    return src.canvas ? `visitor's own image (${src.name.slice(0, 40)})` : src.name;
  };
  const size = (w: number, h: number) => formatSize(w, h, s.unit);
  const lines = [
    `Wall: ${size(s.wallW, s.wallH)}${s.space === "room" ? `, in a room ${formatSize(s.wallW, s.depth, s.unit)}` : ", standalone"}`,
    `Finish: ${finishes.find((f) => f.id === s.finish)!.label}`,
    ...(s.layout === "mural"
      ? [`Full-wall mural: ${label(s.muralSource)}`]
      : s.panels.slice(0, 6).map((p, i) => `Panel ${i + 1}: ${size(p.w, p.h)}, ${label(p.source)}`)),
    ...(s.layout === "mounted" && s.panels.length > 6 ? [`and ${s.panels.length - 6} more panels`] : []),
  ];
  return { dimensions: `Wall ${size(s.wallW, s.wallH)}`, summary: lines.join("\n") };
}

