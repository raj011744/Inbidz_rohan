"use client";

import { MeshReflectorMaterial } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import {
  DoubleSide,
  MathUtils,
  MeshStandardMaterial,
  Object3D,
  type Group,
  type Mesh,
  type PerspectiveCamera,
  type SpotLight,
} from "three";
import { wallArt } from "@/data/artworks";
import { DimLine } from "../three/DimLine";
import { applySurface } from "../three/surface";
import { useExhibitTexture } from "../three/useExhibitTexture";
import { pose, sizes, WALL, type Journey } from "./path";
import { usePlaster } from "./usePlaster";

type P = RefObject<Journey>;
type Index = 0 | 1 | 2 | 3;
const { w: W, h: H, thick } = WALL;

/** One artwork covering the wall face. It washes on over the one before, like a wall being painted. */
function ArtField({ p, index }: { p: P; index: Index }) {
  const size = sizes[index];
  const { gl, scene, camera, invalidate } = useThree();
  const map = useExhibitTexture(wallArt[index], W, H, ["Artwork to come", `${W * size} × ${H * size} m, illustrative`]);
  const mesh = useRef<Mesh>(null);
  const uniforms = useMemo(() => ({ uReveal: { value: 0 } }), []);
  const mat = useMemo(
    () =>
      applySurface(
        new MeshStandardMaterial({ roughness: 0.82, transparent: true }),
        { brush: 1.5 },
        {
          uniforms,
          declare: "uniform float uReveal;",
          main: `float wash=vOwn.x/12.+.5+(sNoise(vOwn*vec3(.35,.6,1.))-.5)*.3;
                 diffuseColor.a*=1.-smoothstep(uReveal*1.6-.45,uReveal*1.6-.15,wash);
                 if(diffuseColor.a<.004) discard;`,
        },
      ),
    [uniforms],
  );
  useEffect(() => () => mat.dispose(), [mat]);
  useEffect(() => {
    mat.map = map;
    mat.needsUpdate = true;
    if (!map) return;
    // Upload and compile now, so the first time this artwork appears there is no dropped frame.
    gl.initTexture(map);
    void gl.compileAsync(scene, camera).then(() => invalidate());
  }, [mat, map, gl, scene, camera, invalidate]);
  useFrame(() => {
    const s = p.current;
    const covered = index < 3 && s[`art${(index + 1) as Index}`] === 1;
    uniforms.uReveal.value = s[`art${index}`];
    mat.userData.surf[3] = pose(s).s;
    if (mesh.current) mesh.current.visible = !!map && s[`art${index}`] > 0 && !covered;
  });
  return (
    <mesh ref={mesh} position={[0, H / 2, 0.02 + index * 0.02]} renderOrder={index + 1} material={mat} receiveShadow>
      <planeGeometry args={[W, H]} />
    </mesh>
  );
}

function Dims({ p, index }: { p: P; index: Index }) {
  const group = useRef<Group>(null);
  const growX = useRef<Group>(null);
  const growY = useRef<Group>(null);
  useFrame(() => {
    const d = p.current[`dims${index}`];
    if (group.current) group.current.visible = d > 0.001;
    growX.current?.scale.setScalar(Math.max(d, 0.001));
    growY.current?.scale.setScalar(Math.max(d, 0.001));
  });
  // The wall gets smaller on screen, so its labels grow in proportion to stay readable.
  const size = [0.5, 0.68, 0.88, 1.12][index];
  return (
    <group ref={group}>
      <DimLine grow={growX} length={W} text={`${W * sizes[index]} m`} size={size} position={[0, H + size * 0.8, 0]} />
      <DimLine
        grow={growY}
        length={H}
        text={`${H * sizes[index]} m`}
        size={size}
        position={[W / 2 + size, H / 2, 0]}
        rotation={[0, 0, Math.PI / 2]}
      />
    </group>
  );
}

/** The shrinking wall, and the full-size one that rises behind it to start the loop again. */
function Walls({ p }: { p: P }) {
  const plaster = usePlaster();
  const nextPlaster = usePlaster();
  const wall = useRef<Group>(null);
  const next = useRef<Mesh>(null);
  useFrame(() => {
    const s = p.current;
    const at = pose(s);
    if (wall.current) {
      wall.current.visible = at.s > 0.001;
      wall.current.scale.setScalar(Math.max(at.s, 0.001));
      wall.current.position.z = at.front;
    }
    plaster.userData.surf[3] = at.s;
    if (next.current) {
      next.current.visible = s.next > -H;
      next.current.position.y = s.next + H / 2;
    }
  });
  return (
    <>
      <group ref={wall}>
        <mesh position={[0, H / 2, -thick / 2]} material={plaster} castShadow receiveShadow>
          <boxGeometry args={[W, H, thick]} />
        </mesh>
        {([0, 1, 2, 3] as const).map((i) => (
          <ArtField key={i} p={p} index={i} />
        ))}
        {([0, 1, 2, 3] as const).map((i) => (
          <Dims key={i} p={p} index={i} />
        ))}
      </group>
      <mesh ref={next} position={[0, -H, -thick / 2]} material={nextPlaster} castShadow receiveShadow>
        <boxGeometry args={[W, H, thick]} />
      </mesh>
    </>
  );
}

/** The dark hall behind, and the spotlight, which tightens as the wall shrinks. */
function Hall({ p, shadows }: { p: P; shadows: boolean }) {
  const back = usePlaster("#3b3631");
  const light = useRef<SpotLight>(null);
  const target = useMemo(() => new Object3D(), []);
  useFrame(() => {
    const f = pose(p.current).focus;
    target.position.y = (H / 2) * f;
    if (light.current) light.current.angle = 0.16 + 0.42 * f;
  });
  return (
    <>
      <mesh position={[0, 10, -9]} material={back} receiveShadow>
        <planeGeometry args={[70, 20]} />
      </mesh>
      <primitive object={target} />
      <spotLight
        ref={light}
        target={target}
        position={[-9, 14, 13]}
        intensity={1500}
        angle={0.58}
        penumbra={0.75}
        color="#ffe6c8"
        castShadow={shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0006}
        shadow-normalBias={0.03}
        shadow-camera-near={1}
        shadow-camera-far={45}
      />
    </>
  );
}

function Rig({ p, onReady }: { p: P; onReady: (invalidate: () => void) => void }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => onReady(invalidate), [invalidate, onReady]);
  useFrame(({ camera, size }) => {
    const cam = camera as PerspectiveCamera;
    const s = pose(p.current);
    cam.position.set(0, s.y, s.z);
    cam.rotation.set(0, 0, 0);
    // Hold the horizontal view on narrow screens so the full 12 m wall still fits.
    const aspect = size.width / size.height;
    const fov = Math.max(42, 2 * MathUtils.radToDeg(Math.atan(0.4 / aspect)));
    if (cam.aspect !== aspect || cam.fov !== fov) {
      cam.aspect = aspect;
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
  });
  return null;
}

export default function JourneyScene({
  p,
  light,
  onReady,
}: {
  p: P;
  light: boolean;
  onReady: (invalidate: () => void) => void;
}) {
  return (
    <Canvas
      frameloop="demand"
      dpr={light ? [1, 1.5] : [1, 1.75]}
      shadows={light ? false : "percentage"}
      camera={{ position: [0, 4.1, 17], fov: 42, near: 0.02, far: 90 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
    >
      <color attach="background" args={["#0b0a09"]} />
      <ambientLight intensity={0.1} color="#9fc4c0" />
      <Rig p={p} onReady={onReady} />
      <Walls p={p} />
      <Hall p={p} shadows={!light} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -8]} receiveShadow>
        <planeGeometry args={[90, 90]} />
        {light ? (
          <meshStandardMaterial color="#1b1815" roughness={0.6} side={DoubleSide} />
        ) : (
          <MeshReflectorMaterial
            color="#1d1a17"
            resolution={768}
            blur={[260, 80]}
            mixBlur={1}
            mixStrength={9}
            mirror={0.55}
            roughness={0.85}
            depthScale={0}
          />
        )}
      </mesh>
    </Canvas>
  );
}
