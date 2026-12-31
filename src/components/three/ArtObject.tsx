"use client";

import { useGLTF } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { Box3, MeshStandardMaterial, Vector3, type Texture } from "three";
import type { Finish } from "./finishes";
import { applySurface } from "./surface";
import { useImage } from "./textures";

const looks: Record<Finish, { roughness: number; plaster?: number; weave?: number; brush?: number; glow?: number }> = {
  canvas: { roughness: 0.85, weave: 1, brush: 0.5 },
  oil: { roughness: 0.32, weave: 0.4, brush: 2 },
  mural: { roughness: 0.95, plaster: 0.7 },
  relief: { roughness: 0.9, plaster: 2.2, brush: 0.9 },
  neon: { roughness: 0.6, brush: 0.6, glow: 0.85 },
};

/**
 * A flat work on a real-thickness panel, in metres, centred on its own origin with its back at z = 0.
 * Real geometric depth is added only when a height image of the actual relief is supplied.
 */
export function ArtPanel({
  map,
  w,
  h,
  depth = 0.04,
  finish = "canvas",
  heightSrc,
  heightM = 0.05,
}: {
  map: Texture | null;
  w: number;
  h: number;
  depth?: number;
  finish?: Finish;
  heightSrc?: string;
  heightM?: number;
}) {
  const height = useImage(heightSrc, false);
  const invalidate = useThree((s) => s.invalidate);
  const mat = useMemo(() => {
    const { roughness, plaster, weave, brush } = looks[finish];
    return applySurface(new MeshStandardMaterial({ roughness }), { plaster, weave, brush });
  }, [finish]);
  useEffect(() => () => mat.dispose(), [mat]);
  useEffect(() => {
    const glow = looks[finish].glow ?? 0;
    mat.map = map;
    mat.emissiveMap = glow ? map : null;
    mat.emissive.setScalar(glow);
    mat.displacementMap = height;
    mat.displacementScale = height ? heightM : 0;
    mat.bumpMap = height;
    mat.bumpScale = height ? 6 : 0;
    mat.needsUpdate = true;
    invalidate();
  }, [mat, map, finish, height, heightM, invalidate]);
  const seg = height ? 256 : 1;
  return (
    <group>
      <mesh position={[0, 0, depth / 2]} castShadow receiveShadow>
        <boxGeometry args={[w, h, depth]} />
        <meshStandardMaterial color="#cfc4b0" roughness={0.95} />
      </mesh>
      {map && (
        <mesh position={[0, 0, depth + 0.002]} material={mat} receiveShadow castShadow={!!height}>
          <planeGeometry args={[w, h, seg, seg]} />
        </mesh>
      )}
    </group>
  );
}

/** A supplied .glb of a real sculpture, scaled to its real height and standing on y = 0. */
export function SculptureModel({ src, heightM }: { src: string; heightM: number }) {
  const { scene } = useGLTF(src);
  const { object, scale, offset } = useMemo(() => {
    const object = scene.clone();
    object.traverse((o) => {
      o.castShadow = true;
      o.receiveShadow = true;
    });
    const box = new Box3().setFromObject(object);
    const size = box.getSize(new Vector3());
    const mid = box.getCenter(new Vector3());
    return { object, scale: heightM / size.y, offset: [-mid.x, -box.min.y, -mid.z] as const };
  }, [scene, heightM]);
  return (
    <group scale={scale}>
      <primitive object={object} position={offset} />
    </group>
  );
}
