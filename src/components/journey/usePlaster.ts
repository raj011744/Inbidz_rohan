import { useEffect, useMemo } from "react";
import { MeshStandardMaterial } from "three";
import { applySurface } from "../three/surface";

export function usePlaster(color = "#8d8579") {
  const mat = useMemo(() => applySurface(new MeshStandardMaterial({ color, roughness: 0.94 }), { plaster: 1 }), [color]);
  useEffect(() => () => mat.dispose(), [mat]);
  return mat;
}
