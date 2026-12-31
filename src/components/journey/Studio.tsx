"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import { MeshStandardMaterial, Object3D, type SpotLight } from "three";
import { artworks } from "@/data/artworks";
import { applySurface } from "../three/surface";
import { useExhibitTexture } from "../three/useExhibitTexture";
import { usePlaster } from "./usePlaster";

/** Hidden for now at the client's request: nothing imports this file. Kept so the studio can come back. */
const studio = [-2.7, 0, -17.7] as const;
const easelCanvas = [studio[0], 1.3, studio[2] - 3.6] as const;

export function Studio({ p, shadows }: { p: RefObject<{ studio: number; spot: number }>; shadows: boolean }) {
  const wall = usePlaster("#7d756a");
  const work = artworks.at(-1);
  const map = useExhibitTexture(work, 1.5, 1, ["Artwork to come", "1.5 × 1 m, illustrative"]);
  const canvasMat = useMemo(
    () => applySurface(new MeshStandardMaterial({ roughness: 0.78 }), { weave: 1, brush: 1 }),
    [],
  );
  useEffect(() => () => canvasMat.dispose(), [canvasMat]);
  useEffect(() => {
    canvasMat.map = map;
    canvasMat.needsUpdate = true;
  }, [canvasMat, map]);

  const day = useRef<SpotLight>(null);
  const spot = useRef<SpotLight>(null);
  const pane = useRef<MeshStandardMaterial>(null);
  const [sx, , sz] = studio;
  const [cx, cy, cz] = easelCanvas;
  const target = useMemo(() => new Object3D(), []);
  useFrame(() => {
    const s = p.current;
    if (day.current) day.current.intensity = s.studio * 75;
    if (spot.current) spot.current.intensity = s.spot * 26;
    if (pane.current) pane.current.emissiveIntensity = s.studio * 1.6;
  });

  const wood = <meshStandardMaterial color="#6d4c33" roughness={0.7} />;
  const cloth = <meshStandardMaterial color="#cfc4b0" roughness={0.95} />;
  return (
    <group>
      <primitive object={target} position={[cx, cy, cz]} />
      <group position={[sx, 0, sz]}>
        <mesh position={[0, 1.6, -5]} material={wall} receiveShadow>
          <planeGeometry args={[6.4, 3.2]} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 3.2, 1.6, -2.5]} rotation={[0, (-s * Math.PI) / 2, 0]} material={wall} receiveShadow>
            <planeGeometry args={[5, 3.2]} />
          </mesh>
        ))}
        <mesh position={[0, 3.2, -2.5]} rotation={[Math.PI / 2, 0, 0]} material={wall}>
          <planeGeometry args={[6.4, 5]} />
        </mesh>
        {/* Tall studio window on the left */}
        <group position={[-3.17, 1.75, -3.1]} rotation={[0, Math.PI / 2, 0]}>
          <mesh>
            <planeGeometry args={[1.8, 2.2]} />
            <meshStandardMaterial ref={pane} color="#0b0a09" emissive="#b9d3d2" />
          </mesh>
          {[-0.9, -0.3, 0.3, 0.9].map((x) => (
            <mesh key={x} position={[x, 0, 0.02]}>
              <boxGeometry args={[0.04, 2.24, 0.05]} />
              <meshStandardMaterial color="#1a1714" />
            </mesh>
          ))}
          {[-1.1, 0.35, 1.1].map((y) => (
            <mesh key={y} position={[0, y, 0.02]}>
              <boxGeometry args={[1.84, 0.04, 0.05]} />
              <meshStandardMaterial color="#1a1714" />
            </mesh>
          ))}
        </group>
        {/* Work table with tins */}
        <group position={[1.95, 0, -3.5]}>
          <mesh position={[0, 0.8, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.3, 0.05, 0.7]} />
            {wood}
          </mesh>
          {[[-0.58, -0.28], [0.58, -0.28], [-0.58, 0.28], [0.58, 0.28]].map(([x, z]) => (
            <mesh key={`${x}${z}`} position={[x, 0.39, z]} castShadow>
              <boxGeometry args={[0.05, 0.78, 0.05]} />
              {wood}
            </mesh>
          ))}
          {[[-0.4, 0.1, "#4f8985"], [-0.22, -0.1, "#b56f42"], [-0.05, 0.12, "#d8cdb9"], [0.2, -0.05, "#2d3f47"]].map(([x, z, c]) => (
            <group key={String(x)} position={[x as number, 0.885, z as number]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.065, 0.065, 0.12, 24]} />
                <meshStandardMaterial color="#8f8a82" metalness={0.8} roughness={0.4} />
              </mesh>
              <mesh position={[0, 0.061, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.058, 24]} />
                <meshStandardMaterial color={c as string} roughness={0.35} />
              </mesh>
            </group>
          ))}
        </group>
        {/* Primed canvases leaning on the back wall */}
        {[[-1.75, 1.5, 1.1], [-2.2, 1.1, 0.8]].map(([x, h, w], i) => (
          <mesh key={i} position={[x, h / 2, -4.72 + i * 0.16]} rotation={[-0.11, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[w, h, 0.035]} />
            {cloth}
          </mesh>
        ))}
      </group>

      {/* Easel */}
      <group position={[cx, 0, cz]}>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.3, 1, -0.09]} rotation={[-0.03, 0, s * 0.13]} castShadow>
            <boxGeometry args={[0.05, 2.05, 0.04]} />
            {wood}
          </mesh>
        ))}
        <mesh position={[0, 0.95, -0.42]} rotation={[0.32, 0, 0]} castShadow>
          <boxGeometry args={[0.05, 2, 0.04]} />
          {wood}
        </mesh>
        <mesh position={[0, 0.775, 0]} castShadow>
          <boxGeometry args={[1.1, 0.05, 0.12]} />
          {wood}
        </mesh>
        <mesh position={[0, cy, -0.021]} castShadow>
          <boxGeometry args={[1.5, 1, 0.04]} />
          {cloth}
        </mesh>
        <mesh position={[0, cy, 0]} material={canvasMat} visible={!!map} receiveShadow>
          <planeGeometry args={[1.5, 1]} />
        </mesh>
      </group>

      <spotLight
        ref={day}
        target={target}
        position={[sx - 2.9, 2.5, sz - 1.9]}
        angle={1}
        penumbra={0.9}
        color="#dbe9e6"
        castShadow={shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.01}
        shadow-camera-near={0.2}
        shadow-camera-far={9}
      />
      <spotLight ref={spot} target={target} position={[cx - 1.1, 3, cz + 1.9]} angle={0.38} penumbra={0.9} color="#ffe0bd" />
    </group>
  );
}
