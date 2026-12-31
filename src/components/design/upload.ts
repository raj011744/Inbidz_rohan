import type { Source } from "./store";

const types = ["image/jpeg", "image/png", "image/webp"];
export const accept = types.join(",");
const MAX_MB = 30;
const MAX_SIDE = 2048;

/** Decodes a visitor's image in the browser and scales it for the GPU. Nothing is sent anywhere. */
export async function readImage(file: File): Promise<Source> {
  if (!types.includes(file.type)) throw new Error(`${file.name} is not a JPG, PNG or WebP image.`);
  if (file.size > MAX_MB * 1024 * 1024) throw new Error(`${file.name} is larger than ${MAX_MB} MB. Export a smaller copy and try again.`);
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error(`${file.name} could not be opened. The file may be damaged.`);
  });
  const k = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * k));
  canvas.height = Math.max(1, Math.round(bitmap.height * k));
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const thumb = document.createElement("canvas");
  const t = 240 / Math.max(canvas.width, canvas.height);
  thumb.width = Math.max(1, canvas.width * t);
  thumb.height = Math.max(1, canvas.height * t);
  thumb.getContext("2d")!.drawImage(canvas, 0, 0, thumb.width, thumb.height);
  return {
    id: crypto.randomUUID(),
    name: file.name,
    url: thumb.toDataURL("image/webp", 0.8),
    aspect: canvas.width / canvas.height,
    canvas,
  };
}
