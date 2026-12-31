"use client";

import gsap from "gsap";
import dynamic from "next/dynamic";
import Link from "next/link";
import { EnquireLink } from "../EnquireLink";
import { useCallback, useEffect, useRef, type ReactNode } from "react";
import { wallArt } from "@/data/artworks";
import { glideScroll } from "@/lib/glide";
import { showDesigner } from "@/lib/features";
import { useLightTier, useReducedMotion, useWebGL } from "@/lib/env3d";
import { buildTimeline, journeyState, LOOP } from "./path";
import { StaticJourney } from "./StaticJourney";

const JourneyScene = dynamic(() => import("./JourneyScene"), { ssr: false });

/** Each caption is visible between `from` and `to`, in timeline units (0–100). */
const captions: { from: number; to: number; text: string; small?: string }[] = [
  { from: 3, to: 21, text: "One wall, twelve metres by eight.", small: `${wallArt[0].title}. Sizes here are illustrative.` },
  { from: 25, to: 40, text: "It shrinks to fit the next work.", small: `${wallArt[1].title}.` },
  { from: 44, to: 59, text: "And the next.", small: `${wallArt[2].title}.` },
  { from: 63, to: 80, text: "Down to a canvas you could carry.", small: `${wallArt[3].title}.` },
  { from: 83, to: 98, text: "Then a new wall, and it begins again." },
];

function Shade({ children }: { children: ReactNode }) {
  return <div className="bg-obsidian/80 px-5 py-4 md:px-6 md:py-3">{children}</div>;
}

export function InfiniteCanvas() {
  const webgl = useWebGL();
  const reduced = useReducedMotion();
  const light = useLightTier();
  const root = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLDivElement>(null);
  const final = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const lines = useRef<(HTMLLIElement | null)[]>([]);
  const p = useRef(journeyState());
  const invalidate = useRef<() => void>(() => {});
  const is3d = webgl !== false && !reduced;

  const onReady = useCallback((inv: () => void) => {
    invalidate.current = inv;
    inv();
    if (veil.current) gsap.to(veil.current, { autoAlpha: 0, duration: 1.6, ease: "power2.out" });
  }, []);

  useEffect(() => {
    if (!is3d || !root.current) return;
    const timeline = buildTimeline(p.current);
    const show = (el: HTMLElement | null, opacity: number) => {
      if (!el) return;
      el.style.opacity = String(opacity);
      el.style.visibility = opacity > 0.01 ? "visible" : "hidden";
    };
    const fade = (t: number, a: number, b: number) => gsap.utils.clamp(0, 1, Math.min((t - a) / 1.6, (b - t) / 1.6));
    const glide = glideScroll(root.current, (scrolled) => {
      const t = scrolled * LOOP;
      timeline.time(t);
      const intro = gsap.utils.clamp(0, 1, (0.1 - scrolled) / 0.05);
      const outro = gsap.utils.clamp(0, 1, (scrolled - 0.9) / 0.05);
      const between = gsap.utils.clamp(0, 1, Math.min((scrolled - 0.1) / 0.03, (0.9 - scrolled) / 0.03));
      show(hero.current, intro);
      show(final.current, outro);
      captions.forEach((c, i) => show(lines.current[i], fade(t, c.from, c.to) * between));
      invalidate.current();
    });
    return () => {
      glide.stop();
      timeline.kill();
      p.current = journeyState();
    };
  }, [is3d]);

  if (!is3d) return <StaticJourney />;

  return (
    <section ref={root} aria-label="The Infinite Canvas" className="relative h-[1200vh]">
      <div className="sticky top-0 h-svh overflow-hidden">
        <div className="absolute inset-0" aria-hidden>
          {webgl && <JourneyScene p={p} light={light} onReady={onReady} />}
          <div ref={veil} className="absolute inset-0 bg-obsidian" />
        </div>

        <div ref={hero} className="absolute inset-0 flex flex-col justify-end bg-linear-to-t from-obsidian from-15% via-obsidian/75 via-38% to-transparent to-65% px-5 pb-14 md:px-10 md:pb-16">
          <h1 className="font-title text-[clamp(2.6rem,9vw,6rem)] leading-[0.95] tracking-normal">Rohan Sharma</h1>
          <p className="mt-4 font-title text-[clamp(1rem,2.4vw,1.5rem)] text-copper">Art Beyond Dimensions</p>
          <p className="mt-5 max-w-md text-lg">Art that transforms spaces into experiences.</p>
          <p className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-base">
            <span className="text-stone">Scroll to shrink the wall</span>
            <a className="link" href="#work">Skip to his work</a>
          </p>
        </div>

        <ol className="pointer-events-none absolute inset-x-0 bottom-0 h-0 px-5 md:px-10">
          {captions.map((c, i) => (
            <li
              key={c.text}
              ref={(el) => void (lines.current[i] = el)}
              style={{ opacity: 0 }}
              className="absolute bottom-8 left-5 max-w-[min(50rem,calc(100vw-2.5rem))] md:bottom-6 md:left-10"
            >
              <Shade>
                <p className="font-serif text-2xl leading-tight md:text-[2.1rem]">{c.text}</p>
                {c.small && <p className="mt-2 text-base text-stone">{c.small}</p>}
              </Shade>
            </li>
          ))}
        </ol>

        <div
          ref={final}
          style={{ opacity: 0, visibility: "hidden" }}
          className="absolute inset-x-0 bottom-0 flex flex-col items-center bg-linear-to-t from-obsidian from-55% to-transparent px-5 pb-10 pt-32 text-center md:pb-14"
        >
          <p className="font-title text-[clamp(2rem,6vw,4.5rem)] leading-none">Rohan Sharma</p>
          <p className="mt-3 font-title text-[clamp(0.95rem,2vw,1.35rem)] text-copper">Art Beyond Dimensions</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/gallery" className="btn btn-solid">Enter the gallery</Link>
            <EnquireLink className="btn bg-obsidian/70" />
            {showDesigner && <Link href="/design" className="btn bg-obsidian/70">Design your canvas</Link>}
          </div>
        </div>
      </div>
    </section>
  );
}
