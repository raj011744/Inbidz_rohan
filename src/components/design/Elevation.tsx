import { coverCrop, type Crop } from "@/lib/crop";
import { formatSize } from "@/lib/units";
import { useDesign, type Source } from "./store";

/** To-scale flat view of the wall for browsers without WebGL. */
export function Elevation() {
  const s = useDesign();
  const art = (src: Source | undefined, w: number, h: number, crop: Crop) => {
    if (!src) return null;
    const { repeat, offset } = coverCrop(src.aspect, w, h, crop);
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src.url}
        alt={src.name}
        className="absolute max-w-none"
        style={{
          width: `${100 / repeat[0]}%`,
          height: `${100 / repeat[1]}%`,
          left: `${(-offset[0] / repeat[0]) * 100}%`,
          bottom: `${(-offset[1] / repeat[1]) * 100}%`,
        }}
      />
    );
  };
  const find = (id: string | null) => s.sources.find((x) => x.id === id);
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 p-6">
      <div
        className="relative w-full overflow-hidden"
        style={{ aspectRatio: s.wallW / s.wallH, background: s.wallColor, maxWidth: `calc(60svh * ${s.wallW / s.wallH})` }}
      >
        {s.layout === "mural"
          ? art(find(s.muralSource), s.wallW, s.wallH, s.muralCrop)
          : s.panels.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-label={`Panel, ${formatSize(p.w, p.h, s.unit)}`}
                aria-pressed={p.id === s.selected}
                onClick={() => s.set({ selected: p.id })}
                className="absolute overflow-hidden border border-obsidian bg-[#d8cdb9] aria-pressed:outline-2 aria-pressed:outline-copper"
                style={{
                  width: `${(p.w / s.wallW) * 100}%`,
                  height: `${(p.h / s.wallH) * 100}%`,
                  left: `${((p.x - p.w / 2 + s.wallW / 2) / s.wallW) * 100}%`,
                  bottom: `${((p.y - p.h / 2) / s.wallH) * 100}%`,
                }}
              >
                {art(find(p.source), p.w, p.h, p.crop)}
              </button>
            ))}
      </div>
      <p className="text-stone">
        {formatSize(s.wallW, s.wallH, s.unit)}, drawn to scale. Your browser can&rsquo;t show the 3D view.
      </p>
    </div>
  );
}
