import Link from "next/link";
import { EnquireLink } from "../EnquireLink";
import { wallArt } from "@/data/artworks";
import { showDesigner } from "@/lib/features";

/** The same journey as one drawing, for reduced motion and browsers without WebGL. */
export function StaticJourney() {
  const spaces = [
    { w: 12, h: 8, label: "12 × 8 m" },
    { w: 6, h: 4, label: "6 × 4 m" },
    { w: 3, h: 2, label: "3 × 2 m" },
    { w: 1.5, h: 1, label: "1.5 × 1 m" },
  ];
  return (
    <section aria-label="The Infinite Canvas" className="px-5 pb-20 pt-32 md:px-10">
      <h1 className="font-title text-[clamp(2.6rem,9vw,6rem)] leading-[0.95]">Rohan Sharma</h1>
      <p className="mt-4 font-title text-[clamp(1rem,2.4vw,1.5rem)] text-copper">Art Beyond Dimensions</p>
      <p className="mt-5 max-w-md text-lg">Art that transforms spaces into experiences.</p>
      <figure className="mt-12 max-w-4xl">
        <svg viewBox="-0.2 -0.2 12.4 8.4" role="img" aria-label="Four nested walls drawn to scale, from 12 by 8 metres down to a 1.5 by 1 metre canvas">
          {spaces.map((s, i) => (
            <g key={s.label} transform={`translate(${i === 0 ? 0 : 12 - s.w - [0, 0.6, 1, 1.3][i]} ${8 - s.h})`}>
              <image href={wallArt[i].src} width={s.w} height={s.h} preserveAspectRatio="xMidYMid slice" />
              <rect width={s.w} height={s.h} fill="none" stroke="#0b0a09" strokeWidth={0.06} />
              <rect width={[2.3, 1.8, 1.4, 1.2][i]} height={[0.7, 0.55, 0.42, 0.3][i]} fill="#0b0a09" />
              <text x={0.12} y={[0.5, 0.39, 0.3, 0.21][i]} fontSize={[0.42, 0.34, 0.26, 0.18][i]} fill="#ece4d6">
                {s.label}
              </text>
            </g>
          ))}
        </svg>
        <figcaption className="mt-4 max-w-prose text-stone">
          One wall, shrinking to fit each work: from twelve metres down to a metre and a half. Dimensions are illustrative.
        </figcaption>
      </figure>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/gallery" className="btn btn-solid">Enter the gallery</Link>
        <EnquireLink className="btn" />
        {showDesigner && <Link href="/design" className="btn">Design your canvas</Link>}
      </div>
    </section>
  );
}
