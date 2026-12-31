"use client";

import { useThree } from "@react-three/fiber";
import { useEffect, useState } from "react";
import { CanvasTexture, SRGBColorSpace, TextureLoader, type Texture } from "three";

const family = (v: string) => getComputedStyle(document.documentElement).getPropertyValue(v).trim() || "serif";

function finish(t: Texture) {
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** An empty slot: a primed surface set out with a muralist's transfer grid, plainly labelled as awaiting artwork. */
function drawSlot(c: HTMLCanvasElement, w: number, h: number, lines: string[]) {
  const px = 2048 / Math.max(w, h);
  c.width = Math.round(w * px);
  c.height = Math.round(h * px);
  const g = c.getContext("2d")!;
  g.fillStyle = "#d8cdb9";
  g.fillRect(0, 0, c.width, c.height);
  const cell = Math.min(c.width, c.height) / 4;
  g.strokeStyle = "rgba(70,60,50,.38)";
  g.lineWidth = 2;
  g.beginPath();
  for (let x = cell; x < c.width - 1; x += cell) g.moveTo(x, 0), g.lineTo(x, c.height);
  for (let y = cell; y < c.height - 1; y += cell) g.moveTo(0, y), g.lineTo(c.width, y);
  g.stroke();
  g.strokeStyle = "rgba(168,92,48,.6)";
  g.beginPath();
  g.moveTo(0, 0), g.lineTo(c.width, c.height);
  g.moveTo(c.width, 0), g.lineTo(0, c.height);
  g.stroke();
  const size = Math.min(cell * 0.3, c.width / 16);
  g.fillStyle = "#2a241e";
  g.textBaseline = "top";
  lines.forEach((t, i) => {
    g.font = `${i ? size * 0.72 : size}px ${family(i ? "--font-body" : "--font-display")}`;
    g.fillText(t, cell * 0.2, cell * 0.2 + i * size * 1.3);
  });
}

function drawLabel(c: HTMLCanvasElement, text: string) {
  const g = c.getContext("2d")!;
  const font = `500 88px ${family("--font-body")}`;
  g.font = font;
  c.width = Math.ceil(g.measureText(text).width) + 64;
  c.height = 128;
  g.font = font;
  g.fillStyle = "#0b0a09";
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = "#ece4d6";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, c.width / 2, 68);
}

function useDrawn(draw: (c: HTMLCanvasElement) => void, key: string) {
  const invalidate = useThree((s) => s.invalidate);
  const [tex, setTex] = useState<CanvasTexture | null>(null);
  useEffect(() => {
    let live = true;
    let made: CanvasTexture | null = null;
    // Canvas text needs the web fonts to be loaded first; a failed font still draws in the fallback face.
    Promise.allSettled(["--font-body", "--font-display"].map((f) => document.fonts.load(`40px ${family(f)}`))).then(() => {
      if (!live) return;
      const c = document.createElement("canvas");
      draw(c);
      made = finish(new CanvasTexture(c)) as CanvasTexture;
      setTex(made);
      invalidate();
    });
    return () => {
      live = false;
      made?.dispose();
    };
    // draw is fully described by key
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, invalidate]);
  return tex;
}

export const useLabel = (text: string) => useDrawn((c) => drawLabel(c, text), text);
export const useSlot = (w: number, h: number, lines: string[]) =>
  useDrawn((c) => drawSlot(c, w, h, lines), `${w}|${h}|${lines.join("|")}`);

export function useImage(src: string | undefined, srgb = true) {
  const invalidate = useThree((s) => s.invalidate);
  const [tex, setTex] = useState<Texture | null>(null);
  useEffect(() => {
    if (!src) return setTex(null);
    let live = true;
    const t = new TextureLoader().load(
      src,
      () => {
        if (!live) return;
        setTex(t);
        invalidate();
      },
      undefined,
      () => console.error("Artwork image failed to load:", src),
    );
    if (srgb) finish(t);
    return () => {
      live = false;
      t.dispose();
    };
  }, [src, srgb, invalidate]);
  return tex;
}
