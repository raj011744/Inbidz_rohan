import Link from "next/link";
import { InfiniteCanvas } from "@/components/journey/InfiniteCanvas";
import { EnquireLink } from "@/components/EnquireLink";
import { artworks, sizeText } from "@/data/artworks";
import { showDesigner } from "@/lib/features";

const practice = [
  { name: "Paintings on demand", detail: "Oil, acrylic, neon and more, on different surfaces", category: "Custom paintings" },
  { name: "Murals", detail: "Architectural walls and commercial spaces", category: "Wall murals" },
  { name: "3D relief", detail: "Work that stands out from the wall", category: "3D relief" },
  { name: "Sculpture", detail: "POP, fibre and thermocol", category: "Sculptures" },
  { name: "Installations", detail: "Custom pieces made for one place", category: "Custom installations" },
];

/** Featured on the homepage, by artwork id. Column spans are out of 12. */
const featured = [
  ["woman-in-the-sea", "md:col-span-7"],
  ["lion", "md:col-span-5"],
  ["buddha-relief", "md:col-span-4"],
  ["painted-elephant", "md:col-span-4"],
  ["bearded-man", "md:col-span-4"],
  ["delhi-metro-museum", "md:col-span-8"],
].flatMap(([id, span]) => artworks.filter((a) => a.id === id).map((a) => ({ ...a, span })));

export default function Home() {
  return (
    <>
      <InfiniteCanvas />

      <section id="work" className="scroll-mt-16 px-5 pt-24 md:px-10 md:pt-36">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="text-[clamp(2rem,5vw,4rem)]">Selected work</h2>
          <Link href="/gallery" className="link">See all {artworks.length} works in the gallery</Link>
        </div>
        <div className="mt-12 grid gap-x-5 gap-y-10 md:grid-cols-12">
          {featured.map((a) => (
            <figure key={a.id} className={a.span}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={a.src} alt={`${a.title}, ${a.medium.toLowerCase()}`} loading="lazy" className="aspect-4/3 w-full object-cover md:aspect-auto md:h-[34rem]" />
              <figcaption className="mt-3">
                {a.title} <span className="text-stone">{a.medium}, {sizeText(a).toLowerCase()}</span>
                <EnquireLink work={a} className="link mt-1 block w-fit" />
              </figcaption>
            </figure>
          ))}
          <figure className="md:col-span-4">
            <video
              src="/artworks/neon-karting.mp4"
              poster="/artworks/neon-karting.webp"
              controls
              muted
              playsInline
              preload="none"
              aria-label="Film of the neon karting mural"
              className="aspect-4/3 w-full bg-basalt object-cover md:aspect-auto md:h-[34rem]"
            />
            <figcaption className="mt-3">
              Neon karting <span className="text-stone">Film of the mural</span>
            </figcaption>
          </figure>
        </div>
      </section>

      <section id="practice" className="scroll-mt-16 px-5 py-24 md:px-10 md:py-36">
        <h2 className="max-w-4xl text-[clamp(2rem,5vw,4rem)]">
          Rohan Sharma works past the edge of the canvas: onto walls, out from them, and into the room.
        </h2>
        <ul className="mt-16 border-t border-seam md:mt-24">
          {practice.map((d) => (
            <li key={d.name} className="border-b border-seam">
              <Link
                href={`/commission?category=${encodeURIComponent(d.category)}`}
                className="group grid items-baseline gap-x-8 gap-y-1 py-6 md:grid-cols-[1.2fr_1fr_auto] md:py-8"
              >
                <span className="font-serif text-3xl transition-[color,translate] duration-500 ease-heavy group-hover:translate-x-3 group-hover:text-copper md:text-5xl">
                  {d.name}
                </span>
                <span className="text-stone">{d.detail}</span>
                <span className="link mt-2 justify-self-start md:mt-0">Commission</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="grid items-center gap-10 bg-ivory px-5 py-20 text-obsidian md:grid-cols-[auto_1fr] md:gap-16 md:px-10 md:py-32">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/rohan-sharma.webp" alt="Rohan Sharma" width={481} height={434} loading="lazy" className="w-full max-w-[26rem]" />
        <div>
          <h2 className="text-[clamp(2rem,4.4vw,3.6rem)]">My name is Rohan, and I am based in Delhi.</h2>
          <p className="mt-6 max-w-xl text-lg">
            I am a professional artist working across India. I make canvas paintings, wall art, murals, 3D relief and
            sculpture, each one created on demand.
          </p>
          <Link href="/commission" className="btn mt-9 border-obsidian bg-obsidian text-ivory">Commission a work</Link>
        </div>
      </section>

      {showDesigner && (
        <section className="grid bg-ivory text-obsidian lg:grid-cols-[1fr_1.25fr]">
          <div className="flex flex-col justify-center px-5 py-20 md:px-10 lg:py-32">
            <h2 className="text-[clamp(2rem,4.4vw,3.6rem)]">See it on your wall before he paints it.</h2>
            <p className="mt-6 max-w-md text-lg">
              Enter your wall&rsquo;s real measurements, place a work or your own image, and walk around it in 3D. Nothing you
              upload leaves your device.
            </p>
            <Link href="/design" className="btn mt-9 self-start border-obsidian bg-obsidian text-ivory">
              Design your canvas
            </Link>
          </div>
          <WallDrawing />
        </section>
      )}

      <section className="px-5 py-24 md:px-10 md:py-36">
        <h2 className="max-w-3xl text-[clamp(2rem,5vw,4rem)]">Tell him about the space.</h2>
        <p className="mt-6 max-w-lg text-lg text-stone">
          A home, a lobby, a facade or a single canvas. Share the place and the size, and start the conversation.
        </p>
        <Link href="/commission" className="btn btn-solid mt-9">Start a commission</Link>
      </section>
    </>
  );
}

/** A 5 × 3 m wall in elevation, drawn at 100 units to the metre. */
function WallDrawing() {
  const ink = "#0b0a09";
  const copper = "#a85c30";
  return (
    <svg
      viewBox="-70 -70 640 450"
      role="img"
      aria-label="Drawing of a 5 by 3 metre wall with a 2.4 by 1.6 metre artwork, a sofa and a person for scale"
      className="h-full w-full self-center bg-[#d8cdb9] p-4 md:p-10"
      fill="none"
      stroke={ink}
      strokeWidth={1.5}
    >
      <rect width={500} height={300} fill="#ece4d6" />
      <path d="M-70 300H570" />
      <rect x={90} y={35} width={240} height={160} fill="#d8cdb9" />
      <path d="M90 75h240M90 115h240M90 155h240M130 35v160M170 35v160M210 35v160M250 35v160M290 35v160" strokeWidth={0.7} />
      <path d="M90 35l240 160M330 35L90 195" stroke={copper} strokeWidth={0.8} />
      <path d="M100 292v-42q0-8 8-8h204q8 0 8 8v42M100 268h220M210 242v26M108 292v8M312 292v8" fill="#6fb0aa" fillOpacity={0.35} />
      <path d="M420 300l4-72-10-4 2-54q2-14 14-16h12q12 2 14 16l2 54-10 4 4 72h-13l-3-66-3 66z" fill={ink} stroke="none" />
      <circle cx={436} cy={140} r={11} fill={ink} stroke="none" />
      <g stroke={copper}>
        <path d="M0 -28H500M0 -36v16M500 -36v16M-28 0V300M-36 0h16M-36 300h16" />
      </g>
      <g fill={ink} stroke="none" fontSize={17} textAnchor="middle">
        <text x={250} y={-38}>5 m</text>
        <text transform="translate(-40 150) rotate(-90)">3 m</text>
        <text x={210} y={218}>2.4 × 1.6 m</text>
      </g>
    </svg>
  );
}
