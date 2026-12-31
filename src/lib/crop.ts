import { clamp } from "./units.ts";

export type Crop = { zoom: number; x: number; y: number };

/**
 * Texture repeat/offset that covers a w×h panel with an image of the given aspect.
 * The image is only ever cropped, never stretched. x and y run 0–1 (0.5 = centred).
 */
export function coverCrop(imageAspect: number, w: number, h: number, crop: Crop) {
  const panel = w / h;
  const zoom = Math.max(1, crop.zoom);
  const rx = Math.min(1, panel / imageAspect) / zoom;
  const ry = Math.min(1, imageAspect / panel) / zoom;
  return {
    repeat: [rx, ry] as const,
    offset: [(1 - rx) * clamp(crop.x, 0, 1), (1 - ry) * clamp(crop.y, 0, 1)] as const,
  };
}
