"use client";

import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { artworks, galleryCategories, sizeText, type Artwork } from "@/data/artworks";
import { useLightTier, useReducedMotion, useWebGL } from "@/lib/env3d";
import { glideScroll } from "@/lib/glide";
import { EnquireLink } from "../EnquireLink";
import type { View } from "./GalleryScene";

const GalleryScene = dynamic(() => import("./GalleryScene"), { ssr: false });
const last = artworks.length - 1;

function Details({ work }: { work: Artwork }) {
  return (
    <>
      <h2 className="text-3xl md:text-4xl">{work.title}</h2>
      <p className="mt-3 text-lg">{sizeText(work)}</p>
      <p className="mt-1 text-stone">
        {work.medium}. {work.note}
      </p>
      <EnquireLink work={work} className="btn btn-solid mt-5" />
    </>
  );
}

export function Gallery() {
  const webgl = useWebGL();
  const reduced = useReducedMotion();
  const light = useLightTier();
  const [index, setIndex] = useState(0);
  const [close, setClose] = useState(false);
  const root = useRef<HTMLElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const tab = useRef<HTMLButtonElement>(null);
  const view = useRef<View>({ x: 0, zoom: 0, yaw: 0 });
  const glide = useRef<ReturnType<typeof glideScroll> | null>(null);
  const invalidate = useRef<() => void>(() => {});
  const is3d = webgl !== false && !reduced;
  const { category } = artworks[index];

  const onReady = useCallback((inv: () => void) => {
    invalidate.current = inv;
    inv();
    gsap.to(veil.current, { autoAlpha: 0, duration: 1.2, ease: "power2.out" });
  }, []);

  useEffect(() => {
    if (!is3d || !root.current) return;
    const g = glideScroll(
      root.current,
      (progress) => {
        view.current.x = progress * last;
        setIndex(Math.round(view.current.x));
        invalidate.current();
      },
      // Settles on a work, so the wall never rests halfway through a change.
      { snapTo: 1 / last, inertia: false, delay: 0.12, duration: { min: 0.5, max: 1.3 }, ease: "sine.inOut" },
    );
    glide.current = g;
    return () => g.stop();
  }, [is3d]);

  const go = useCallback((to: number, from: number) => {
    const i = Math.min(Math.max(to, 0), last);
    if (Math.abs(i - from) < 2) return glide.current?.to(i / last);
    // A long jump fades through dark instead of racing past every work on the way.
    gsap.to(veil.current, {
      autoAlpha: 1,
      duration: 0.35,
      onComplete: () => {
        glide.current?.to(i / last, true);
        gsap.to(veil.current, { autoAlpha: 0, duration: 0.9, delay: 0.35 });
      },
    });
  }, []);

  useEffect(() => {
    const el = tab.current;
    el?.parentElement?.scrollTo({ left: el.offsetLeft - (el.parentElement.clientWidth - el.offsetWidth) / 2, behavior: "smooth" });
  }, [category]);

  useEffect(() => setClose(false), [index]);
  useEffect(() => {
    gsap.to(view.current, { zoom: close ? 1 : 0, duration: 1.4, ease: "power2.inOut", onUpdate: () => invalidate.current() });
  }, [close]);

  useEffect(() => {
    if (!is3d) return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "ArrowRight") go(index + 1, index);
      else if (ev.key === "ArrowLeft") go(index - 1, index);
      else if (ev.key === "Escape") setClose(false);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [is3d, index, go]);

  if (!is3d)
    return (
      <div className="px-5 pb-24 pt-32 md:px-10">
        <h1 className="text-5xl md:text-7xl">Gallery</h1>
        <ul className="mt-14">
          {artworks.map((work) => (
            <li key={work.id} className="grid gap-6 border-t border-seam py-10 md:grid-cols-2 md:gap-12">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={work.src} alt={`${work.title}, ${work.medium}`} loading="lazy" className="max-h-[80svh] max-w-full" />
              <div><Details work={work} /></div>
            </li>
          ))}
        </ul>
      </div>
    );

  return (
    <section ref={root} aria-label="Gallery" className="relative" style={{ height: `${artworks.length * 90 + 10}vh` }}>
      <h1 className="sr-only">Gallery</h1>
      <div
        className="sticky top-0 h-svh min-h-[34rem] overflow-hidden"
        onPointerMove={(ev) => {
          if (ev.pointerType !== "mouse" || !artworks[index].cutout) return;
          const yaw = (ev.clientX / window.innerWidth - 0.5) * 0.5;
          gsap.to(view.current, { yaw, duration: 0.9, ease: "power2.out", overwrite: "auto", onUpdate: () => invalidate.current() });
        }}
      >
        <div className="absolute inset-0" aria-hidden>
          {webgl && <GalleryScene v={view} index={index} light={light} onReady={onReady} />}
          <div ref={veil} className="absolute inset-0 bg-obsidian" />
        </div>

        <nav aria-label="Collections" className="absolute inset-x-0 top-16 flex gap-6 overflow-x-auto bg-obsidian/85 px-5 [scrollbar-width:none] md:px-10">
          {galleryCategories.map((c) => (
            <button
              key={c}
              ref={c === category ? tab : undefined}
              type="button"
              aria-current={c === category ? "true" : undefined}
              onClick={() => go(artworks.findIndex((a) => a.category === c), index)}
              className="min-h-12 shrink-0 border-b border-transparent text-base text-stone transition-colors hover:text-ivory aria-[current]:border-copper aria-[current]:text-ivory"
            >
              {c}
            </button>
          ))}
        </nav>

        <div className="absolute inset-x-0 bottom-0 flex flex-col gap-4 p-5 md:inset-x-auto md:bottom-10 md:left-10 md:w-[23rem] md:p-0">
          <div aria-live="polite">
            <AnimatePresence mode="wait">
              {!close && (
                <motion.div
                  key={index}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { duration: 0.6, ease: "easeOut" } }}
                  exit={{ opacity: 0, transition: { duration: 0.25 } }}
                  className="bg-obsidian/85 p-5 md:p-7"
                >
                  <Details work={artworks[index]} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="flex bg-obsidian/85">
            <button type="button" className="seg" disabled={index === 0} onClick={() => go(index - 1, index)}>Previous</button>
            <button type="button" className="seg" aria-pressed={close} onClick={() => setClose(!close)}>
              {close ? "Step back" : "Look closer"}
            </button>
            <button type="button" className="seg" disabled={index === last} onClick={() => go(index + 1, index)}>Next</button>
          </div>
        </div>
      </div>
    </section>
  );
}
