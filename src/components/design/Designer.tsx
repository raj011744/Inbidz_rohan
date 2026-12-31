"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { useLightTier, useWebGL } from "@/lib/env3d";
import { useHandoff } from "@/lib/handoff";
import { Controls } from "./Controls";
import type { SceneApi } from "./DesignScene";
import { Elevation } from "./Elevation";
import { describe, useDesign, type Space } from "./store";

const DesignScene = dynamic(() => import("./DesignScene"), {
  ssr: false,
  loading: () => <p className="grid h-full place-items-center text-stone">Building your space…</p>,
});

function Start({ onPick }: { onPick: (s: Space) => void }) {
  return (
    <div className="px-5 pb-20 pt-28 md:px-10 md:pt-36">
      <h1 className="max-w-3xl text-[clamp(2.4rem,6vw,5rem)]">Design your canvas</h1>
      <p className="mt-5 max-w-xl text-lg text-stone">
        Build your space at its real size and see how a work sits in it. Nothing is saved: refreshing or leaving clears the design.
      </p>
      <div className="mt-12 grid gap-px bg-seam md:grid-cols-2">
        <button type="button" onClick={() => onPick("room")} className="group bg-basalt p-6 text-left transition-colors duration-500 hover:bg-ivory hover:text-obsidian md:p-10">
          <svg viewBox="0 0 320 180" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden className="w-full">
            <path d="M0 0l80 40h160L320 0M80 40v90h160V40M80 130L0 180M240 130l80 50" />
            <path d="M125 55h70v42h-70z" stroke="#cf8757" strokeWidth={2} />
            <path d="M110 140v-14q0-4 4-4h92q4 0 4 4v14zM118 140v6M202 140v6" />
          </svg>
          <span className="mt-8 block font-serif text-3xl md:text-4xl">A room</span>
          <span className="mt-2 block text-stone group-hover:text-obsidian">Width, height and depth, with furniture and light.</span>
        </button>
        <button type="button" onClick={() => onPick("wall")} className="group bg-basalt p-6 text-left transition-colors duration-500 hover:bg-ivory hover:text-obsidian md:p-10">
          <svg viewBox="0 0 320 180" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden className="w-full">
            <path d="M0 150h320M50 30h210v120H50zM260 30l14-8v120l-14 8M50 30l14-8h210" />
            <path d="M70 46h170v78H70z" stroke="#cf8757" strokeWidth={2} />
          </svg>
          <span className="mt-8 block font-serif text-3xl md:text-4xl">A standalone wall</span>
          <span className="mt-2 block text-stone group-hover:text-obsidian">One surface up to 20 metres wide, for murals and facades.</span>
        </button>
      </div>
    </div>
  );
}

export function Designer() {
  const webgl = useWebGL();
  const light = useLightTier();
  const router = useRouter();
  const api = useRef<SceneApi | null>(null);
  const space = useDesign((s) => s.space);
  const { set, setWall, reset } = useDesign.getState();

  // The design lives only while this page is open.
  useEffect(() => () => useDesign.getState().reset(), []);

  if (!space)
    return (
      <Start
        onPick={(picked) => {
          if (picked === "wall") setWall(8, 4);
          set({ space: picked });
          scrollTo(0, 0);
        }}
      />
    );

  const save = () => {
    const url = api.current?.capture();
    if (!url) return;
    const a = document.createElement("a");
    a.href = url;
    a.download = "design-your-canvas.jpg";
    a.click();
  };
  const enquire = () => {
    useHandoff.getState().set({ ...describe(useDesign.getState()), preview: api.current?.capture() ?? null });
    router.push("/commission");
  };

  return (
    <div className="pt-16 lg:grid lg:h-svh lg:grid-cols-[minmax(0,1fr)_25rem]">
      <h1 className="sr-only">Design your canvas</h1>
      <div className="sticky top-16 z-20 h-[46svh] bg-obsidian lg:relative lg:top-0 lg:h-auto">
        <div className="absolute inset-0 touch-none" role="img" aria-label="3D view of your wall. All settings are also available as controls beside it.">
          {webgl ? <DesignScene api={api} light={light} /> : webgl === false ? <Elevation /> : null}
        </div>
        {webgl && (
          <div className="absolute bottom-3 left-3 flex bg-obsidian/85 md:bottom-6 md:left-6" role="group" aria-label="Camera">
            <button type="button" className="seg whitespace-nowrap" onClick={() => api.current?.front()}>Front view</button>
            <button type="button" className="seg min-w-11" aria-label="Zoom in" onClick={() => api.current?.zoom(0.8)}>+</button>
            <button type="button" className="seg min-w-11" aria-label="Zoom out" onClick={() => api.current?.zoom(1.25)}>−</button>
          </div>
        )}
      </div>
      <div className="flex flex-col border-seam lg:min-h-0 lg:border-l">
        <div className="lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
          <Controls />
        </div>
        <div className="space-y-2 border-t border-seam p-5">
          <button type="button" className="btn btn-solid w-full" onClick={enquire}>Enquire about this design</button>
          <div className="flex gap-2">
            {webgl && <button type="button" className="seg" onClick={save}>Save picture</button>}
            <button type="button" className="seg" onClick={reset}>Start over</button>
          </div>
        </div>
      </div>
    </div>
  );
}
