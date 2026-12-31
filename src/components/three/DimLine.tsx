"use client";

import type { Group } from "three";
import type { Ref } from "react";
import { useLabel } from "./textures";

/** An architect's dimension line, centred on its own x axis. `grow` is scaled from 0 to 1 to draw it out. */
export function DimLine({
  length,
  text,
  size = 0.3,
  color = "#cf8757",
  grow,
  labelAt = 0,
  ...props
}: {
  length: number;
  text: string;
  /** Label height in scene units. */
  size?: number;
  color?: string;
  /** Shifts the label along the line, for lines whose middle is out of view. */
  labelAt?: number;
  grow?: Ref<Group>;
  position?: [number, number, number];
  rotation?: [number, number, number];
}) {
  const label = useLabel(text);
  const t = size * 0.055;
  const img = label?.image as HTMLCanvasElement | undefined;
  return (
    <group {...props}>
      <group ref={grow}>
        <mesh>
          <boxGeometry args={[length, t, t]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[(s * length) / 2, 0, 0]}>
            <boxGeometry args={[t, size * 0.9, t]} />
            <meshBasicMaterial color={color} toneMapped={false} />
          </mesh>
        ))}
        {label && img && (
          <mesh position={[labelAt, 0, t]}>
            <planeGeometry args={[(size * img.width) / img.height, size]} />
            <meshBasicMaterial map={label} toneMapped={false} />
          </mesh>
        )}
      </group>
    </group>
  );
}
