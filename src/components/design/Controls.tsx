"use client";

import { useRef, useState } from "react";
import { coverCrop, type Crop } from "@/lib/crop";
import { units } from "@/lib/units";
import { finishes } from "../three/finishes";
import { Check, Choice, Group, LengthField, Slider } from "./fields";
import { limits, useDesign } from "./store";
import { accept, readImage } from "./upload";

const wallColors = [
  { hex: "#a89d8c", name: "Plaster" },
  { hex: "#cfc4b0", name: "Ivory" },
  { hex: "#f1ede4", name: "White" },
  { hex: "#6f6a63", name: "Stone grey" },
  { hex: "#5f7f7b", name: "Muted turquoise" },
  { hex: "#9a5b38", name: "Copper clay" },
  { hex: "#2b2724", name: "Charcoal" },
];

function SpaceTab() {
  const s = useDesign();
  return (
    <>
      <Group title="Dimensions">
        <Choice label="Units" value={s.unit} options={units.map((u) => ({ id: u.id, label: u.name }))} onChange={(unit) => s.set({ unit })} />
        <div className="grid grid-cols-2 gap-4">
          <LengthField slider label="Wall width" unit={s.unit} value={s.wallW} min={limits.wallW[0]} max={limits.wallW[1]} onChange={(v) => s.setWall(v, s.wallH)} />
          <LengthField slider label="Wall height" unit={s.unit} value={s.wallH} min={limits.wallH[0]} max={limits.wallH[1]} onChange={(v) => s.setWall(s.wallW, v)} />
        </div>
        {s.space === "room" && (
          <LengthField slider label="Room depth" unit={s.unit} value={s.depth} min={limits.depth[0]} max={limits.depth[1]} onChange={(depth) => s.set({ depth })} />
        )}
        <div>
          <Check label="Show dimensions" checked={s.dims} onChange={(dims) => s.set({ dims })} />
          <Check label="Show a 1.7 m person for scale" checked={s.person} onChange={(person) => s.set({ person })} />
        </div>
      </Group>
      <Group title={s.space === "room" ? "Room" : "Wall"}>
        <fieldset>
          <legend className="mb-2 text-[0.95rem] text-stone">Wall colour</legend>
          <div className="flex flex-wrap items-center gap-2">
            {wallColors.map((c) => (
              <button
                key={c.hex}
                type="button"
                aria-label={c.name}
                aria-pressed={s.wallColor === c.hex}
                style={{ background: c.hex }}
                className="size-11 border border-seam aria-pressed:outline-2 aria-pressed:outline-offset-2 aria-pressed:outline-ivory"
                onClick={() => s.set({ wallColor: c.hex })}
              />
            ))}
            <label className="flex min-h-11 items-center gap-2 pl-2 text-[0.95rem]">
              <input type="color" className="size-11 bg-transparent" value={s.wallColor} onChange={(e) => s.set({ wallColor: e.target.value })} />
              Custom
            </label>
          </div>
        </fieldset>
        <Choice
          label="Floor"
          value={s.floor}
          options={[{ id: "wood", label: "Wood" }, { id: "stone", label: "Stone" }, { id: "concrete", label: "Concrete" }]}
          onChange={(floor) => s.set({ floor })}
        />
        {s.space === "room" && <Check label="Furnish the room" checked={s.furnished} onChange={(furnished) => s.set({ furnished })} />}
      </Group>
    </>
  );
}

function CropControls({ aspect, w, h, crop, onChange }: { aspect: number; w: number; h: number; crop: Crop; onChange: (c: Crop) => void }) {
  const { repeat } = coverCrop(aspect, w, h, crop);
  return (
    <div className="space-y-3">
      <Slider label="Crop: zoom" min={1} max={4} value={crop.zoom} onChange={(zoom) => onChange({ ...crop, zoom })} />
      <Slider label="Crop: left to right" min={0} max={1} value={crop.x} disabled={repeat[0] > 0.999} onChange={(x) => onChange({ ...crop, x })} />
      <Slider label="Crop: bottom to top" min={0} max={1} value={crop.y} disabled={repeat[1] > 0.999} onChange={(y) => onChange({ ...crop, y })} />
    </div>
  );
}

function ArtworkTab() {
  const s = useDesign();
  const input = useRef<HTMLInputElement>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const mural = s.layout === "mural";
  const panel = s.panels.find((p) => p.id === s.selected);
  const activeId = mural ? s.muralSource : panel?.source;
  const active = s.sources.find((x) => x.id === activeId);

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    const failed: string[] = [];
    for (const f of files) {
      try {
        const src = await readImage(f);
        s.addSource(src);
        useDesign.getState().useSource(src.id);
      } catch (e) {
        failed.push(e instanceof Error ? e.message : `${f.name} could not be opened.`);
      }
    }
    setErrors(failed);
    setBusy(false);
    if (input.current) input.current.value = "";
  };

  return (
    <>
      <Group title="Placement">
        <Choice
          label="How the work meets the wall"
          value={s.layout}
          options={[{ id: "mounted", label: "Mounted panels" }, { id: "mural", label: "Full-wall mural" }]}
          onChange={(layout) => s.set({ layout })}
        />
        {!mural && (
          <div className="flex flex-wrap gap-1.5">
            {s.panels.map((p, i) => (
              <button key={p.id} type="button" className="seg" aria-pressed={p.id === s.selected} onClick={() => s.set({ selected: p.id })}>
                Panel {i + 1}
              </button>
            ))}
            <button type="button" className="seg" disabled={s.panels.length >= 12} onClick={s.addPanel}>Add panel</button>
          </div>
        )}
      </Group>

      <Group title="Artwork">
        {!mural && !panel && <p className="text-stone">Select or add a panel first, then choose its artwork.</p>}
        {s.sources.length > 0 && (
          <ul className="grid grid-cols-3 gap-2">
            {s.sources.map((x) => (
              <li key={x.id}>
                <button
                  type="button"
                  disabled={!mural && !panel}
                  aria-pressed={x.id === activeId}
                  onClick={() => s.useSource(x.id)}
                  className="block w-full border border-seam aria-pressed:border-copper aria-pressed:outline-1 aria-pressed:outline-copper"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={x.url} alt={x.name} className="aspect-square w-full object-cover" />
                </button>
              </li>
            ))}
          </ul>
        )}
        {!s.sources.some((x) => x.work) && (
          <p className="text-stone">Rohan&rsquo;s portfolio will appear here. For now, try the space with an image of your own.</p>
        )}
        <div>
          <input ref={input} id="upload" type="file" accept={accept} multiple className="peer sr-only" onChange={(e) => upload(e.target.files)} />
          <label htmlFor="upload" className="btn w-full cursor-pointer peer-focus-visible:outline-2 peer-focus-visible:outline-turquoise">
            {busy ? "Opening image…" : "Use your own image"}
          </label>
          <p className="mt-2 text-[0.95rem] text-stone">JPG, PNG or WebP. It stays on your device and is gone when you leave.</p>
          <div role="alert">
            {errors.map((e) => <p key={e} className="mt-2 text-copper">{e}</p>)}
          </div>
        </div>
      </Group>

      {mural
        ? active && (
            <Group title="Mural crop">
              <p className="text-stone">You can also drag the mural in the 3D view.</p>
              <CropControls aspect={active.aspect} w={s.wallW} h={s.wallH} crop={s.muralCrop} onChange={(muralCrop) => s.set({ muralCrop })} />
            </Group>
          )
        : panel && (
            <Group title="Size and position">
              <p className="text-stone">Drag the panel to move it, or its corners to resize.</p>
              <div className="grid grid-cols-2 gap-4">
                <LengthField
                  label="Width" unit={s.unit} value={panel.w} min={limits.panel[0]} max={s.wallW}
                  onChange={(w) => s.updatePanel(panel.id, panel.locked ? { w, h: (w * panel.h) / panel.w } : { w })}
                />
                <LengthField
                  label="Height" unit={s.unit} value={panel.h} min={limits.panel[0]} max={s.wallH}
                  onChange={(h) => s.updatePanel(panel.id, panel.locked ? { h, w: (h * panel.w) / panel.h } : { h })}
                />
                <LengthField
                  label="From left edge" unit={s.unit} value={panel.x - panel.w / 2 + s.wallW / 2} min={0} max={s.wallW - panel.w}
                  onChange={(v) => s.updatePanel(panel.id, { x: v + panel.w / 2 - s.wallW / 2 })}
                />
                <LengthField
                  label="From floor" unit={s.unit} value={panel.y - panel.h / 2} min={0} max={s.wallH - panel.h}
                  onChange={(v) => s.updatePanel(panel.id, { y: v + panel.h / 2 })}
                />
              </div>
              <Check label="Keep proportions" checked={panel.locked} onChange={(locked) => s.updatePanel(panel.id, { locked })} />
              {!panel.locked && <p className="text-[0.95rem] text-stone">Changing the shape crops the image. It is never stretched.</p>}
              {active && <CropControls aspect={active.aspect} w={panel.w} h={panel.h} crop={panel.crop} onChange={(crop) => s.updatePanel(panel.id, { crop })} />}
              <div className="flex gap-1.5">
                <button type="button" className="seg" onClick={() => s.updatePanel(panel.id, { x: 0 })}>Centre on wall</button>
                <button type="button" className="seg" onClick={() => s.removePanel(panel.id)}>Remove panel</button>
              </div>
            </Group>
          )}
    </>
  );
}

function LookTab() {
  const s = useDesign();
  return (
    <>
      <Group title="Finish">
        <Choice label="Surface of the artwork" value={s.finish} options={finishes} onChange={(finish) => s.set({ finish })} />
        <p className="text-[0.95rem] text-stone">
          Finishes show surface and sheen on a flat image. A 3D relief or sculpture is modelled by Rohan for your project.
        </p>
      </Group>
      <Group title="Light">
        <Choice
          label="Time and mood"
          value={s.lighting}
          options={[{ id: "gallery", label: "Gallery spot" }, { id: "daylight", label: "Daylight" }, { id: "evening", label: "Evening" }]}
          onChange={(lighting) => s.set({ lighting })}
        />
      </Group>
    </>
  );
}

const tabs = [
  { id: "space", label: "Space", view: SpaceTab },
  { id: "artwork", label: "Artwork", view: ArtworkTab },
  { id: "look", label: "Finish and light", view: LookTab },
];

export function Controls() {
  const [tab, setTab] = useState("space");
  const View = tabs.find((t) => t.id === tab)!.view;
  return (
    <>
      <div className="sticky top-0 z-10 flex bg-obsidian" role="group" aria-label="Design settings">
        {tabs.map((t) => (
          <button key={t.id} type="button" className="seg flex-auto!" aria-pressed={t.id === tab} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>
      <View />
    </>
  );
}
