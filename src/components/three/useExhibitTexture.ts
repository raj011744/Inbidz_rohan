"use client";

import { useEffect, useState } from "react";
import type { Texture } from "three";
import type { Artwork } from "@/data/artworks";
import { coverCrop } from "@/lib/crop";
import { useImage, useSlot } from "./textures";

/** The real artwork, cropped (never stretched) to w×h, or the labelled empty slot when there is none. */
export function useExhibitTexture(work: Pick<Artwork, "src"> | undefined, w: number, h: number, lines: string[]) {
  const image = useImage(work?.src);
  const slot = useSlot(w, h, lines);
  const [cropped, setCropped] = useState<Texture | null>(null);
  useEffect(() => {
    if (!image) return setCropped(null);
    const t = image.clone();
    const img = image.image as HTMLImageElement;
    const { repeat, offset } = coverCrop(img.width / img.height, w, h, { zoom: 1, x: 0.5, y: 0.5 });
    t.repeat.set(...repeat);
    t.offset.set(...offset);
    setCropped(t);
    return () => t.dispose();
  }, [image, w, h]);
  return work ? cropped : slot;
}
