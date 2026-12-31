/** Kept apart from the 3D code so the controls do not pull in Three.js. */
export type Finish = "canvas" | "oil" | "mural" | "relief" | "neon";
export const finishes: { id: Finish; label: string }[] = [
  { id: "canvas", label: "Acrylic on canvas" },
  { id: "oil", label: "Oil, glossy" },
  { id: "mural", label: "Mural on plaster" },
  { id: "relief", label: "Plaster texture" },
  { id: "neon", label: "Neon accents" },
];
