/**
 * Rohan's portfolio, from the photographs he supplied. Titles describe what is shown. To add a piece:
 * put images in public/artworks and add one entry per piece.
 */
export const galleryCategories = [
  "Canvas paintings",
  "Monumental murals",
  "3D relief",
  "Sculptures",
  "Commercial projects",
] as const;
export type GalleryCategory = (typeof galleryCategories)[number];

export type Artwork = {
  id: string;
  title: string;
  category: GalleryCategory;
  medium: string;
  /** Size in metres. Labelled "approx." until `measured` is set; the current ones are estimated from the photographs. */
  widthM: number;
  heightM: number;
  /** Set to true once widthM and heightM are the real measurements. */
  measured?: boolean;
  /** e.g. "/artworks/title.webp". Longest side about 2048px. */
  src: string;
  note?: string;
  /** Used only by the hidden design studio: a relief's height image and height, and a sculpture's .glb scan. */
  depthSrc?: string;
  depthM?: number;
  modelSrc?: string;
  /** For a photograph that shows more than the work: its size in metres at the work's scale, and how high up it the work starts. */
  photo?: { size: [number, number]; base: number };
  /** A photograph of a whole place. widthM and heightM only set how large it is shown, so no size is given. */
  place?: boolean;
  /** Relief and sculpture: a transparent cut-out of the photograph, stood on a plinth of [width, height, depth] metres. */
  cutout?: {
    src: string;
    /** Greyscale, white = nearest. Rounds the cut-out slightly; it is not a scan. */
    depthSrc: string;
    plinth: [number, number, number];
  };
};

export const artworks: Artwork[] = [
  { id: "portrait-with-glasses", title: "Portrait with glasses", category: "Canvas paintings", medium: "Painting on canvas", widthM: 0.6, heightM: 0.84, src: "/artworks/portrait-with-glasses.webp" },
  { id: "bearded-man", title: "Bearded man", category: "Canvas paintings", medium: "Painting on canvas", widthM: 0.4, heightM: 0.46, src: "/artworks/bearded-man.webp" },
  { id: "sikh-guru", title: "Sikh guru", category: "Canvas paintings", medium: "Oil on canvas", widthM: 0.9, heightM: 1, src: "/artworks/sikh-guru.webp" },
  { id: "warrior-and-vulture", title: "Warrior and vulture", category: "Canvas paintings", medium: "Painting", widthM: 1.2, heightM: 1.2, src: "/artworks/warrior-and-vulture.webp" },
  { id: "man-with-glasses", title: "Man with glasses", category: "Canvas paintings", medium: "Painting", widthM: 0.6, heightM: 0.7, src: "/artworks/man-with-glasses.webp" },
  { id: "portrait-white-hair", title: "Portrait with white hair", category: "Canvas paintings", medium: "Painting", widthM: 0.6, heightM: 0.9, src: "/artworks/portrait-white-hair.webp" },
  { id: "feathered-abstract", title: "Red and blue abstract", category: "Canvas paintings", medium: "Painting on canvas", widthM: 2.6, heightM: 1.6, src: "/artworks/feathered-abstract.webp" },
  { id: "two-faces", title: "Two faces", category: "Canvas paintings", medium: "Painting", widthM: 0.8, heightM: 2.3, src: "/artworks/two-faces.webp" },
  { id: "blue-and-orange-abstract", title: "Blue and orange abstract", category: "Canvas paintings", medium: "Framed painting", widthM: 3.9, heightM: 2, src: "/artworks/blue-and-orange-abstract.webp", note: "Size includes the frame." },
  { id: "sunset-over-water", title: "Sunset over water", category: "Canvas paintings", medium: "Framed painting", widthM: 1, heightM: 0.79, src: "/artworks/sunset-over-water.webp", note: "Size includes the frame." },
  { id: "shark-garden", title: "Shark in a garden", category: "Monumental murals", medium: "Mural", widthM: 2.9, heightM: 2.7, src: "/artworks/shark-garden.webp" },
  { id: "woman-in-the-sea", title: "Woman in the sea", category: "Monumental murals", medium: "Mural", widthM: 3.4, heightM: 2.55, src: "/artworks/woman-in-the-sea.webp" },
  { id: "lion", title: "Lion", category: "Monumental murals", medium: "Mural", widthM: 1.8, heightM: 2.4, src: "/artworks/lion.webp" },
  { id: "india-gate", title: "India Gate", category: "Monumental murals", medium: "Mural", widthM: 4.4, heightM: 4.7, src: "/artworks/india-gate.webp" },
  { id: "flowers-on-a-column", title: "Flowers on a column", category: "Monumental murals", medium: "Mural around a column", widthM: 6, heightM: 3.3, src: "/artworks/flowers-on-a-column.webp" },
  { id: "buddha-and-lotus", title: "Buddha and lotus", category: "Monumental murals", medium: "Mural on a pillar", widthM: 2.6, heightM: 5.6, src: "/artworks/buddha-and-lotus.webp" },
  { id: "lord-buddha", title: "Lord Buddha", category: "Monumental murals", medium: "Mural on a pillar", widthM: 5.5, heightM: 5.8, src: "/artworks/lord-buddha.webp", note: "Photographed while being painted." },
  { id: "toucan", title: "Toucan", category: "Monumental murals", medium: "Mural on a pillar", widthM: 4.4, heightM: 5.8, src: "/artworks/toucan.webp", note: "Photographed while being painted." },
  { id: "bird-on-a-pillar", title: "Bird on a pillar", category: "Monumental murals", medium: "Mural on a pillar", widthM: 1.5, heightM: 4.8, src: "/artworks/bird-on-a-pillar.webp", note: "Photographed while being painted." },
  { id: "woman-and-sunrise", title: "Woman and sunrise", category: "Monumental murals", medium: "Mural", widthM: 8.8, heightM: 3.2, src: "/artworks/woman-and-sunrise.webp" },
  { id: "floral-arch", title: "Floral arch", category: "Monumental murals", medium: "Wall painting", widthM: 1.6, heightM: 2.8, src: "/artworks/floral-arch.webp" },
  { id: "shark-in-progress", title: "Shark, in progress", category: "Monumental murals", medium: "Mural", widthM: 2.8, heightM: 3.7, src: "/artworks/shark-in-progress.webp", note: "Photographed while being painted." },
  { id: "neon-zebra", title: "Neon zebra", category: "Monumental murals", medium: "Neon mural", widthM: 2.6, heightM: 2.7, src: "/artworks/neon-zebra.webp" },
  { id: "neon-panda", title: "Neon panda", category: "Monumental murals", medium: "Neon mural", widthM: 3, heightM: 2.9, src: "/artworks/neon-panda.webp" },
  { id: "roaring-tiger", title: "Roaring tiger", category: "Monumental murals", medium: "Mural", widthM: 4.1, heightM: 4.8, src: "/artworks/roaring-tiger.webp" },
  { id: "octopus", title: "Octopus", category: "Monumental murals", medium: "Mural", widthM: 2.9, heightM: 2.1, src: "/artworks/octopus.webp" },
  { id: "children-at-play", title: "Children at play", category: "Monumental murals", medium: "Mural", widthM: 6, heightM: 3.2, src: "/artworks/children-at-play.webp" },
  { id: "school-building", title: "Deer and lotus, school building", category: "Monumental murals", medium: "Mural on a building", widthM: 8, heightM: 13, src: "/artworks/school-building.webp" },
  { id: "apartment-tower", title: "Recreate, Rebuild, Reclaim", category: "Monumental murals", medium: "Mural on a building", widthM: 4, heightM: 16, src: "/artworks/apartment-tower.webp", photo: { size: [14.2, 19.6], base: 1.3 } },
  { id: "white-tiger", title: "White tiger", category: "Monumental murals", medium: "Mural", widthM: 2.6, heightM: 2.8, src: "/artworks/white-tiger.webp", note: "Photographed while being painted." },
  { id: "blue-lotus", title: "Blue lotus", category: "Monumental murals", medium: "Mural", widthM: 4.6, heightM: 1.6, src: "/artworks/blue-lotus.webp", note: "Photographed while being painted." },
  { id: "lotus-subway", title: "Lotus subway", category: "Monumental murals", medium: "Murals on two facing walls", widthM: 8, heightM: 5.7, src: "/artworks/lotus-subway.webp", place: true },
  { id: "buddha-relief", title: "Buddha", category: "3D relief", medium: "Relief", widthM: 0.45, heightM: 0.73, src: "/artworks/buddha-relief.webp", note: "Shown from one photograph.", cutout: { src: "/artworks/cutouts/buddha-relief.webp", depthSrc: "/artworks/cutouts/buddha-relief-depth.webp", plinth: [0.5, 1, 0.5] } },
  { id: "krishna-and-radha", title: "Krishna and Radha", category: "3D relief", medium: "Painted relief", widthM: 0.9, heightM: 1.2, src: "/artworks/krishna-and-radha.webp" },
  { id: "bearded-warrior", title: "Bearded warrior", category: "3D relief", medium: "Relief", widthM: 0.7, heightM: 1.03, src: "/artworks/bearded-warrior.webp", note: "Shown from one photograph.", cutout: { src: "/artworks/cutouts/bearded-warrior.webp", depthSrc: "/artworks/cutouts/bearded-warrior-depth.webp", plinth: [0.75, 0.85, 0.45] } },
  { id: "angel-relief", title: "Angel in an arch", category: "3D relief", medium: "Relief wall", widthM: 3.4, heightM: 1.8, src: "/artworks/angel-relief.webp" },
  { id: "tree-relief", title: "Tree on a staircase", category: "3D relief", medium: "Relief wall", widthM: 3.4, heightM: 4.5, src: "/artworks/tree-relief.webp" },
  { id: "moon", title: "Moon", category: "3D relief", medium: "Relief with lighting", widthM: 2.2, heightM: 3, src: "/artworks/moon.webp" },
  { id: "painted-elephant", title: "Painted elephant", category: "Sculptures", medium: "Painted sculpture", widthM: 2.8, heightM: 2.2, src: "/artworks/painted-elephant.webp", photo: { size: [3.06, 4.08], base: 0.79 } },
  { id: "portrait-head", title: "Portrait head", category: "Sculptures", medium: "Sculpture", widthM: 0.3, heightM: 0.55, src: "/artworks/portrait-head.webp", note: "Shown from one photograph.", cutout: { src: "/artworks/cutouts/portrait-head.webp", depthSrc: "/artworks/cutouts/portrait-head-depth.webp", plinth: [0.42, 1.05, 0.42] } },
  { id: "deer-head", title: "Deer head", category: "Sculptures", medium: "Sculpture", widthM: 0.5, heightM: 0.99, src: "/artworks/deer-head.webp", note: "Shown from one photograph.", cutout: { src: "/artworks/cutouts/deer-head.webp", depthSrc: "/artworks/cutouts/deer-head-depth.webp", plinth: [0.42, 0.85, 0.42] } },
  { id: "neon-karting", title: "Neon karting", category: "Commercial projects", medium: "Neon mural", widthM: 3.6, heightM: 2.7, src: "/artworks/neon-karting.webp" },
  { id: "porsche-camp-911", title: "Porsche, Camp 911 Namibia", category: "Commercial projects", medium: "Mural", widthM: 3.5, heightM: 2.8, src: "/artworks/porsche-camp-911.webp" },
  { id: "delhi-metro-museum", title: "Delhi Metro Museum", category: "Commercial projects", medium: "Mural", widthM: 8.6, heightM: 3.9, src: "/artworks/delhi-metro-museum.webp" },
  { id: "three-foxes", title: "Three foxes", category: "Commercial projects", medium: "Mural", widthM: 11.4, heightM: 5.3, src: "/artworks/three-foxes.webp" },
  { id: "statesman-house", title: "Statesman House", category: "Commercial projects", medium: "Mural", widthM: 5, heightM: 2.5, src: "/artworks/statesman-house.webp" },
  { id: "city-and-gardens", title: "City and gardens", category: "Commercial projects", medium: "Mural", widthM: 6.2, heightM: 2.8, src: "/artworks/city-and-gardens.webp" },
  { id: "soldier", title: "Soldier", category: "Commercial projects", medium: "Neon mural on a pillar", widthM: 1.2, heightM: 2.6, src: "/artworks/soldier.webp" },
];

/** The four pieces on the homepage wall, largest first. Cropped to 3:2 with people and furniture left out. */
export const wallArt = [
  { src: "/artworks/walk/1-shark.webp", title: "Shark in a garden, mural" },
  { src: "/artworks/walk/2-karting.webp", title: "Neon karting, mural" },
  { src: "/artworks/walk/3-porsche.webp", title: "Porsche, Camp 911 Namibia, mural" },
  { src: "/artworks/walk/4-portrait.webp", title: "Portrait with glasses, painting on canvas (detail)" },
];

/** "Approx. 3.8 × 2.4 m", or in centimetres for small works. */
export function sizeText({ widthM, heightM, measured, place }: Pick<Artwork, "widthM" | "heightM" | "measured" | "place">) {
  if (place) return "Size on request";
  const cm = Math.max(widthM, heightM) <= 1;
  const n = (m: number) => (cm ? Math.round(m * 100) : m);
  return `${measured ? "" : "Approx. "}${n(widthM)} × ${n(heightM)} ${cm ? "cm" : "m"}`;
}
