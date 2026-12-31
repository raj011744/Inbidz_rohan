"use client";

import { MeshReflectorMaterial } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import { MathUtils, MeshStandardMaterial, Object3D, type Group, type Mesh, type PerspectiveCamera, type SpotLight } from "three";
import { artworks, type Artwork } from "@/data/artworks";
import { coverCrop } from "@/lib/crop";
import { DimLine } from "../three/DimLine";
import { applySurface } from "../three/surface";
import { useImage } from "../three/textures";
import { blend, showing, smooth, stopFor } from "./stops";

/** x: position along the works. zoom: 0 to 1, looking closer. yaw: turn of a cut-out, in radians. */
export type View = { x: number; zoom: number; yaw: number };
type V = RefObject<View>;

const stops = artworks.map(stopFor);
const TAN = Math.tan(MathUtils.degToRad(20));

/** Camera distance that fits a w×h work with room for its measurements and the caption: beside it on wide screens, below it on tall ones. */
function distance(w: number, h: number, aspect: number) {
  const tall = aspect < 1;
  const fit = Math.max((h * (tall ? 2.35 : 1.75)) / 2 / TAN, (w * (tall ? 1.36 : 1.8)) / 2 / (TAN * aspect));
  // Small works also look a little smaller, so the change of size can be felt.
  return fit * MathUtils.clamp((Math.max(w, h) / 4) ** -0.1, 1, 1.25);
}
/** How far back on its plinth a cut-out stands. */
const setBack = (depth: number) => Math.min(0.45, depth / 2);

/** Uploads a texture and compiles its material ahead of time, so nothing stutters when the work appears. */
function useWarm(ready: boolean) {
  const { gl, scene, camera, invalidate } = useThree();
  useEffect(() => {
    if (!ready) return;
    // Not compileAsync: it polls forever if the work is unloaded before its shader is ready.
    gl.compile(scene, camera);
    invalidate();
  }, [ready, gl, scene, camera, invalidate]);
}

/** A painting on the wall's face. It washes on over the one before while the wall changes size. */
function Painting({ v, index, work }: { v: V; index: number; work: Artwork }) {
  const map = useImage(work.src);
  const gl = useThree((s) => s.gl);
  const mesh = useRef<Mesh>(null);
  const uniforms = useMemo(() => ({ uReveal: { value: 0 } }), []);
  const mat = useMemo(
    () =>
      applySurface(
        new MeshStandardMaterial({ roughness: 0.85, transparent: true }),
        {}, // no added texture: the photographs already show the real brushwork
        {
          uniforms,
          declare: "uniform float uReveal;",
          main: `float wash=vOwn.x+.5+(sNoise(vOwn*vec3(4.2,4.8,1.))-.5)*.3;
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
    if (map) gl.initTexture(map);
  }, [mat, map, gl]);
  useWarm(!!map);
  useFrame(() => {
    if (!mesh.current) return;
    const { from, t, wall } = blend(stops, v.current.x);
    const shown = showing(artworks, index, from, t);
    mesh.current.visible = !!map && shown > 0;
    if (!map || !shown) return;
    uniforms.uReveal.value = shown;
    const next = index > from;
    mesh.current.renderOrder = next ? 2 : 1;
    mesh.current.scale.set(wall[0], wall[1], 1);
    mesh.current.position.set(0, wall[1] / 2, wall[0] * (next ? 0.004 : 0.002));
    // Re-cropped as the wall changes shape, so the painting is never stretched.
    const img = map.image as HTMLImageElement;
    const { repeat, offset } = coverCrop(img.width / img.height, wall[0], wall[1], { zoom: 1, x: 0.5, y: 0.5 });
    map.repeat.set(...repeat);
    map.offset.set(...offset);
  });
  return (
    <mesh ref={mesh} visible={false} material={mat} receiveShadow>
      <planeGeometry />
    </mesh>
  );
}

/** A photograph's cut-out standing on the plinth, rounded a little so it has depth as it turns. */
function CutOut({ v, index, work, cutout }: { v: V; index: number; work: Artwork; cutout: NonNullable<Artwork["cutout"]> }) {
  const map = useImage(cutout.src);
  const depth = useImage(cutout.depthSrc, false);
  const mesh = useRef<Mesh>(null);
  const ready = !!map && !!depth;
  useWarm(ready);
  const relief = Math.min(work.widthM, work.heightM) * 0.3;
  useFrame(() => {
    if (!mesh.current) return;
    const { x, yaw } = v.current;
    const { from, t, wall } = blend(stops, x);
    const shown = showing(artworks, index, from, t);
    mesh.current.visible = shown > 0;
    mesh.current.castShadow = shown > 0.5;
    (mesh.current.material as MeshStandardMaterial).opacity = shown;
    mesh.current.position.set(0, wall[1] + work.heightM / 2 - 0.005, -setBack(wall[2]));
    mesh.current.rotation.y = MathUtils.clamp((index - x) * 0.9, -0.45, 0.45) + yaw;
  });
  if (!ready) return null;
  return (
    <mesh ref={mesh} visible={false} renderOrder={3}>
      <planeGeometry args={[work.widthM, work.heightM, 96, 96]} />
      <meshStandardMaterial map={map} displacementMap={depth} displacementScale={relief} roughness={0.8} transparent alphaTest={0.02} />
    </mesh>
  );
}

function Dims({ v, index, work }: { v: V; index: number; work: Artwork }) {
  const group = useRef<Group>(null);
  const growX = useRef<Group>(null);
  const growY = useRef<Group>(null);
  const stop = stops[index];
  const { widthM: w, heightM: h } = work;
  const base = work.photo?.base ?? stop.base;
  // Labels are 30 px tall on any screen, whatever the size of the work.
  const screen = useThree((s) => s.size);
  const size = (distance(stop.w, stop.h, screen.width / screen.height) * TAN * 2 * 30) / screen.height;
  const cm = Math.max(w, h) <= 1;
  const text = (m: number) => `${work.measured ? "" : "≈ "}${cm ? `${Math.round(m * 100)} cm` : `${m} m`}`;
  useFrame(() => {
    const d = smooth(1.6 - Math.abs(v.current.x - index) * 6) * (1 - v.current.zoom);
    if (group.current) group.current.visible = d > 0.001;
    growX.current?.scale.setScalar(Math.max(d, 0.001));
    growY.current?.scale.setScalar(Math.max(d, 0.001));
  });
  return (
    <group ref={group} position={[0, base, work.cutout ? -setBack(work.cutout.plinth[2]) : stop.w * 0.006]}>
      <DimLine grow={growX} length={w} text={text(w)} size={size} position={[0, h + size * 0.9, 0]} />
      <DimLine grow={growY} length={h} text={text(h)} size={size} position={[w / 2 + size * 0.9, h / 2, 0]} rotation={[0, 0, Math.PI / 2]} />
    </group>
  );
}

/** The one wall that every work is shown on, its lamp, and the camera. All three follow the size of the work. */
function Wall({ v, shadows }: { v: V; shadows: boolean }) {
  const wall = useRef<Mesh>(null);
  const lamp = useRef<SpotLight>(null);
  const target = useMemo(() => new Object3D(), []);
  const plaster = useMemo(
    () => applySurface(new MeshStandardMaterial({ color: "#a89d8c", roughness: 0.94 }), { plaster: 1, world: true }),
    [],
  );
  useEffect(() => () => plaster.dispose(), [plaster]);
  useFrame(({ camera, size }) => {
    const { x, zoom } = v.current;
    const at = blend(stops, x);
    const [w, h, d] = at.wall;
    wall.current?.scale.set(w, h, d);
    wall.current?.position.set(0, h / 2, -d / 2);

    const middle = at.base + at.h / 2;
    const reach = Math.max(at.w, at.h) * 0.95 + 0.5;
    target.position.set(0, middle, 0);
    if (lamp.current) {
      lamp.current.position.set(-reach * 0.75, middle + reach * 0.95, reach * 1.35);
      lamp.current.intensity = (18 - 5 * smooth(at.base * 5)) * reach * reach;
    }

    const cam = camera as PerspectiveCamera;
    const aspect = size.width / size.height;
    const tall = aspect < 1;
    const far = distance(at.w, at.h, aspect);
    const z = far * (1 - 0.62 * zoom);
    const span = far * TAN;
    cam.position.set(tall ? 0 : -span * aspect * 0.27 * (1 - zoom), middle + span * (tall ? -0.2 : 0.07) * (1 - zoom), z);
    cam.rotation.set(0, 0, 0);
    cam.near = z * 0.05;
    cam.updateProjectionMatrix();
  });
  return (
    <>
      <mesh ref={wall} material={plaster} castShadow receiveShadow>
        <boxGeometry />
      </mesh>
      <primitive object={target} />
      <spotLight
        ref={lamp}
        target={target}
        angle={0.5}
        penumbra={0.8}
        color="#ffe9d0"
        castShadow={shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0006}
        shadow-normalBias={0.01}
        shadow-camera-near={0.3}
        shadow-camera-far={40}
      />
    </>
  );
}

function Ready({ onReady }: { onReady: (invalidate: () => void) => void }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => onReady(invalidate), [invalidate, onReady]);
  return null;
}

export default function GalleryScene({
  v,
  index,
  light,
  onReady,
}: {
  v: V;
  /** The nearest work. Only it and its neighbours are loaded, so the rest take no GPU memory. */
  index: number;
  light: boolean;
  onReady: (invalidate: () => void) => void;
}) {
  return (
    <Canvas frameloop="demand" dpr={light ? [1, 1.5] : [1, 1.75]} shadows={light ? false : "percentage"} camera={{ fov: 40, near: 0.1, far: 90 }}>
      <color attach="background" args={["#0b0a09"]} />
      <ambientLight intensity={0.35} color="#c9d6d2" />
      <Ready onReady={onReady} />
      <Wall v={v} shadows={!light} />
      {artworks.map((work, i) =>
        Math.abs(i - index) > 2 ? null : (
          <group key={work.id}>
            {work.cutout ? <CutOut v={v} index={i} work={work} cutout={work.cutout} /> : <Painting v={v} index={i} work={work} />}
            {!work.place && <Dims v={v} index={i} work={work} />}
          </group>
        ),
      )}
      <mesh position={[0, 20, -9]} receiveShadow>
        <planeGeometry args={[140, 40]} />
        <meshStandardMaterial color="#3b3631" roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 26]} receiveShadow>
        <planeGeometry args={[140, 100]} />
        {light ? (
          <meshStandardMaterial color="#1b1815" roughness={0.6} />
        ) : (
          <MeshReflectorMaterial color="#1d1a17" resolution={768} blur={[260, 80]} mixBlur={1} mixStrength={7} mirror={0.55} roughness={0.85} />
        )}
      </mesh>
    </Canvas>
  );
}
