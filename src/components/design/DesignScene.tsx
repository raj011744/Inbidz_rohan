"use client";

import { ContactShadows, OrbitControls, RoundedBox } from "@react-three/drei";
import { Canvas, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type ComponentRef, type RefObject } from "react";
import {
  BackSide,
  CanvasTexture,
  MathUtils,
  MeshStandardMaterial,
  Object3D,
  Plane,
  Shape,
  SRGBColorSpace,
  Vector3,
  type PerspectiveCamera,
  type Texture,
} from "three";
import { coverCrop, type Crop } from "@/lib/crop";
import { clamp, format } from "@/lib/units";
import { ArtPanel, SculptureModel } from "../three/ArtObject";
import { DimLine } from "../three/DimLine";
import { applySurface } from "../three/surface";
import { useImage, useSlot } from "../three/textures";
import { limits, useDesign, type Panel, type Source } from "./store";

type Controls = ComponentRef<typeof OrbitControls>;
export type SceneApi = { capture: () => string; front: () => void; zoom: (k: number) => void };

/** The source image cropped to w×h, or a labelled empty panel. */
function useSourceTexture(src: Source | undefined, w: number, h: number, crop: Crop, empty: string) {
  const invalidate = useThree((s) => s.invalidate);
  const image = useImage(src && !src.canvas ? src.url : undefined);
  const own = useMemo(() => {
    if (!src?.canvas) return null;
    const t = new CanvasTexture(src.canvas);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [src]);
  useEffect(() => () => own?.dispose(), [own]);
  // Quantised so dragging a corner does not redraw the empty panel on every pixel.
  const r = Math.round((w / h) * 10) / 10 || 0.1;
  const slot = useSlot(r, 1, [empty]);
  const base = own ?? image;
  const tex = useMemo<Texture | null>(() => {
    const t = base?.clone() ?? null;
    if (t) t.needsUpdate = true;
    return t;
  }, [base]);
  useEffect(() => () => tex?.dispose(), [tex]);
  useEffect(() => {
    if (!tex) return;
    const img = tex.image as { width: number; height: number };
    const { repeat, offset } = coverCrop(img.width / img.height, w, h, crop);
    tex.repeat.set(...repeat);
    tex.offset.set(...offset);
    invalidate();
  }, [tex, w, h, crop, invalidate]);
  return src ? tex : slot;
}

const plane = new Plane(new Vector3(0, 0, 1), 0);
const hit = new Vector3();

/** Drags on the wall plane, reporting the pointer in wall metres. Orbiting pauses while dragging. */
function useWallDrag(onMove: (x: number, y: number, start: { x: number; y: number }) => void, onStart?: () => void) {
  const controls = useThree((s) => s.controls) as unknown as Controls | null;
  const start = useRef<{ x: number; y: number } | null>(null);
  const at = (e: ThreeEvent<PointerEvent>) => (e.ray.intersectPlane(plane, hit) ? { x: hit.x, y: hit.y } : null);
  const end = (e: ThreeEvent<PointerEvent>) => {
    if (!start.current) return;
    start.current = null;
    (e.target as Element).releasePointerCapture(e.pointerId);
    if (controls) controls.enabled = true;
  };
  return {
    onPointerDown: (e: ThreeEvent<PointerEvent>) => {
      if (e.button !== 0) return;
      e.stopPropagation();
      onStart?.();
      start.current = at(e);
      (e.target as Element).setPointerCapture(e.pointerId);
      if (controls) controls.enabled = false;
    },
    onPointerMove: (e: ThreeEvent<PointerEvent>) => {
      if (!start.current) return;
      e.stopPropagation();
      const p = at(e);
      if (p) onMove(p.x, p.y, start.current);
    },
    onPointerUp: end,
    // Keeps the wall behind from reading the end of a drag as a click that clears the selection.
    onClick: (e: ThreeEvent<MouseEvent>) => e.stopPropagation(),
    onPointerCancel: end,
  };
}

function Handle({ panel, sx, sy }: { panel: Panel; sx: number; sy: number }) {
  const from = useRef(panel);
  const update = useDesign((s) => s.updatePanel);
  const drag = useWallDrag(
    (x, y) => {
      const p = from.current;
      // The opposite corner stays where it is.
      const ax = p.x - (sx * p.w) / 2;
      const ay = p.y - (sy * p.h) / 2;
      const { wallW, wallH } = useDesign.getState();
      const maxW = sx > 0 ? wallW / 2 - ax : ax + wallW / 2;
      const maxH = sy > 0 ? wallH - ay : ay;
      let w = clamp((x - ax) * sx, limits.panel[0], maxW);
      let h = clamp((y - ay) * sy, limits.panel[0], maxH);
      if (p.locked) {
        const k = Math.min(Math.max(w / p.w, h / p.h), maxW / p.w, maxH / p.h);
        w = p.w * k;
        h = p.h * k;
      }
      update(p.id, { w, h, x: ax + (sx * w) / 2, y: ay + (sy * h) / 2 });
    },
    () => void (from.current = panel),
  );
  const size = MathUtils.clamp(Math.min(panel.w, panel.h) * 0.07, 0.04, 0.16);
  return (
    <group position={[(sx * panel.w) / 2, (sy * panel.h) / 2, 0.07]}>
      <mesh>
        <boxGeometry args={[size, size, 0.02]} />
        <meshBasicMaterial color="#cf8757" toneMapped={false} />
      </mesh>
      {/* Larger invisible target for fingers */}
      <mesh {...drag} position={[0, 0, 0.01]}>
        <planeGeometry args={[size * 2.6, size * 2.6]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

function MountedPanel({ panel, order }: { panel: Panel; order: number }) {
  const src = useDesign((s) => s.sources.find((x) => x.id === panel.source));
  const { finish, dims, unit, wallW, wallH, updatePanel, set } = useDesign();
  const selected = useDesign((s) => s.selected === panel.id);
  const map = useSourceTexture(src, panel.w, panel.h, panel.crop, "Choose an artwork");
  const from = useRef(panel);
  const drag = useWallDrag(
    (x, y, start) => updatePanel(panel.id, { x: from.current.x + x - start.x, y: from.current.y + y - start.y }),
    () => {
      from.current = panel;
      set({ selected: panel.id });
    },
  );
  const text = clamp(Math.max(Math.min(wallW, wallH) * 0.04, wallW * 0.022), 0.07, 0.4);
  if (src?.work?.modelSrc)
    return (
      <group position={[panel.x, 0, 0.6]}>
        <SculptureModel src={src.work.modelSrc} heightM={src.work.heightM} />
      </group>
    );
  return (
    <group position={[panel.x, panel.y, order * 0.004]}>
      <group {...drag}>
        <ArtPanel map={map} w={panel.w} h={panel.h} finish={finish} heightSrc={src?.work?.depthSrc} heightM={src?.work?.depthM} />
      </group>
      {selected && (
        <group name="editor-only">
          {[-1, 1].flatMap((sx) => [-1, 1].map((sy) => <Handle key={`${sx}${sy}`} panel={panel} sx={sx} sy={sy} />))}
        </group>
      )}
      {dims && (
        <>
          <DimLine length={panel.w} text={format(panel.w, unit)} size={text} color="#6fb0aa" position={[0, -panel.h / 2 - text, 0.06]} />
          <DimLine length={panel.h} text={format(panel.h, unit)} size={text} color="#6fb0aa" position={[panel.w / 2 + text, 0, 0.06]} rotation={[0, 0, Math.PI / 2]} />
        </>
      )}
    </group>
  );
}

function Mural() {
  const { wallW, wallH, finish, muralCrop, muralSource, set } = useDesign();
  const src = useDesign((s) => s.sources.find((x) => x.id === muralSource));
  const map = useSourceTexture(src, wallW, wallH, muralCrop, "Choose an artwork");
  const from = useRef(muralCrop);
  // Dragging a mural slides the image under the wall's edges.
  const drag = useWallDrag(
    (x, y, start) => {
      if (!src) return;
      const { repeat } = coverCrop(src.aspect, wallW, wallH, from.current);
      const shift = (d: number, span: number, r: number) => (r < 0.999 ? (d / span) * (r / (1 - r)) : 0);
      set({
        muralCrop: {
          ...from.current,
          x: clamp(from.current.x - shift(x - start.x, wallW, repeat[0]), 0, 1),
          y: clamp(from.current.y - shift(y - start.y, wallH, repeat[1]), 0, 1),
        },
      });
    },
    () => void (from.current = muralCrop),
  );
  return (
    <group position={[0, wallH / 2, 0]} {...drag}>
      <ArtPanel map={map} w={wallW} h={wallH} depth={0.004} finish={finish} heightSrc={src?.work?.depthSrc} heightM={src?.work?.depthM} />
    </group>
  );
}

const floors = {
  wood: { color: "#6f4e35", roughness: 0.55 },
  stone: { color: "#a79d8e", roughness: 0.35 },
  concrete: { color: "#6b665f", roughness: 0.85 },
};

function Furniture({ wallW, depth }: { wallW: number; depth: number }) {
  const sofa = "#4d7471";
  if (wallW < 2.8 || depth < 2.6) return null;
  return (
    <group position={[-Math.min(wallW / 2 - 1.4, 0.4), 0, 0.62]}>
      {/* 2.2 m sofa */}
      <RoundedBox args={[2.2, 0.26, 0.9]} radius={0.05} position={[0, 0.27, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={sofa} roughness={0.95} />
      </RoundedBox>
      {[-0.5, 0.5].map((x) => (
        <RoundedBox key={x} args={[0.94, 0.16, 0.7]} radius={0.05} position={[x * 0.96, 0.46, 0.08]} castShadow receiveShadow>
          <meshStandardMaterial color="#5a827f" roughness={0.95} />
        </RoundedBox>
      ))}
      <RoundedBox args={[2.2, 0.46, 0.2]} radius={0.06} position={[0, 0.56, -0.36]} castShadow receiveShadow>
        <meshStandardMaterial color={sofa} roughness={0.95} />
      </RoundedBox>
      {[-1.02, 1.02].map((x) => (
        <RoundedBox key={x} args={[0.18, 0.34, 0.9]} radius={0.05} position={[x, 0.48, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={sofa} roughness={0.95} />
        </RoundedBox>
      ))}
      {/* Rug and low table */}
      <mesh position={[0, 0.006, 1.15]} receiveShadow>
        <boxGeometry args={[2.7, 0.012, 1.5]} />
        <meshStandardMaterial color="#b9ac96" roughness={1} />
      </mesh>
      <mesh position={[0, 0.34, 1.15]} castShadow receiveShadow>
        <cylinderGeometry args={[0.42, 0.42, 0.04, 48]} />
        <meshStandardMaterial color="#3a2a1f" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.17, 1.15]} castShadow>
        <cylinderGeometry args={[0.05, 0.2, 0.32, 24]} />
        <meshStandardMaterial color="#3a2a1f" roughness={0.5} />
      </mesh>
    </group>
  );
}

/** A plain 1.7 m figure, for scale. */
function Person({ x, z }: { x: number; z: number }) {
  const shape = useMemo(() => {
    const s = new Shape();
    s.moveTo(-0.12, 0);
    s.lineTo(-0.15, 0.8);
    s.lineTo(-0.2, 0.78);
    s.lineTo(-0.23, 1.3);
    s.quadraticCurveTo(-0.22, 1.43, -0.06, 1.45);
    s.lineTo(-0.045, 1.5);
    s.absarc(0, 1.59, 0.11, Math.PI * 1.35, -Math.PI * 0.35, true);
    s.lineTo(0.06, 1.45);
    s.quadraticCurveTo(0.22, 1.43, 0.23, 1.3);
    s.lineTo(0.2, 0.78);
    s.lineTo(0.15, 0.8);
    s.lineTo(0.12, 0);
    s.lineTo(0.02, 0);
    s.lineTo(0, 0.74);
    s.lineTo(-0.02, 0);
    return s;
  }, []);
  return (
    <group position={[x, 0, z]}>
      <mesh castShadow>
        <extrudeGeometry args={[shape, { depth: 0.05, bevelEnabled: false, curveSegments: 24 }]} />
        <meshStandardMaterial color="#24201c" roughness={0.9} />
      </mesh>
    </group>
  );
}

const lights = {
  gallery: { ambient: 0.35, spot: 1, sun: 0, spotColor: "#ffe9cf", bg: "#0b0a09" },
  daylight: { ambient: 1.1, spot: 0.12, sun: 2.4, spotColor: "#ffffff", bg: "#26292a" },
  evening: { ambient: 0.14, spot: 0.55, sun: 0, spotColor: "#ffbd80", bg: "#070605" },
};

function Space({ shadows }: { shadows: boolean }) {
  const { space, wallW, wallH, depth, wallColor, floor, furnished, person, dims, unit, layout, panels, lighting, set } = useDesign();
  const room = space === "room";
  // A sculpture stands where the sofa would be.
  const sculpture = useDesign((s) => s.layout === "mounted" && s.panels.some((p) => s.sources.find((x) => x.id === p.source)?.work?.modelSrc));
  const l = lights[lighting];
  const wall = useMemo(() => applySurface(new MeshStandardMaterial({ roughness: 0.94 }), { plaster: 0.35, world: true }), []);
  useEffect(() => () => wall.dispose(), [wall]);
  wall.color.set(wallColor);
  const target = useMemo(() => new Object3D(), []);
  const floorDepth = room ? depth : Math.max(6, wallW);
  const floorWidth = room ? wallW : wallW + 6;
  const reach = Math.max(2, Math.min(room ? depth * 0.8 : 99, Math.max(wallW * 0.75, wallH)));
  const text = clamp(Math.max(Math.min(wallW, wallH) * 0.055, wallW * 0.03), 0.1, 0.6);
  const T = 0.2;
  return (
    <>
      <color attach="background" args={[l.bg]} />
      <hemisphereLight intensity={l.ambient} color="#fff7ea" groundColor="#57493b" />
      <primitive object={target} position={[0, wallH * 0.5, 0]} />
      <spotLight
        target={target}
        position={[-wallW * 0.22, wallH + (room ? -0.08 : 1.2), reach]}
        angle={Math.min(1.25, Math.atan((Math.max(wallW, wallH) * 0.72) / reach))}
        penumbra={0.9}
        intensity={l.spot * 7.5 * reach * reach}
        color={l.spotColor}
        castShadow={shadows}
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.015}
      />
      {l.sun > 0 && (
        <directionalLight
          target={target}
          position={[wallW * 0.8 + 3, wallH + 3, 6]}
          intensity={l.sun}
          color="#fff4e2"
        />
      )}

      {/* Feature wall: its face sits exactly at z = 0 */}
      <mesh position={[0, wallH / 2, -T / 2]} material={wall} receiveShadow castShadow onClick={() => set({ selected: null })}>
        <boxGeometry args={[wallW, wallH, T]} />
      </mesh>
      <mesh position={[0, 0, floorDepth / 2 - (room ? 0 : 1.5)]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[floorWidth, floorDepth + (room ? 0 : 3)]} />
        <meshStandardMaterial {...floors[floor]} />
      </mesh>
      {room && (
        <>
          {/* Seen from inside only, so the camera can look in from outside the room */}
          <mesh position={[0, wallH / 2, depth / 2]} receiveShadow>
            <boxGeometry args={[wallW + 0.002, wallH, depth + 0.002]} />
            <meshStandardMaterial attach="material-0" side={BackSide} color={wallColor} roughness={0.95} />
            <meshStandardMaterial attach="material-1" side={BackSide} color={wallColor} roughness={0.95} />
            <meshStandardMaterial attach="material-2" side={BackSide} color="#e9e2d5" roughness={1} />
            <meshBasicMaterial attach="material-3" visible={false} />
            <meshStandardMaterial attach="material-4" side={BackSide} color={wallColor} roughness={0.95} />
            <meshBasicMaterial attach="material-5" visible={false} />
          </mesh>
          {/* Skirting */}
          <mesh position={[0, 0.05, 0.008]} receiveShadow visible={layout === "mounted"}>
            <boxGeometry args={[wallW, 0.1, 0.016]} />
            <meshStandardMaterial color="#e9e2d5" roughness={0.7} />
          </mesh>
          {furnished && !sculpture && <Furniture wallW={wallW} depth={depth} />}
        </>
      )}
      {person && <Person x={wallW / 2 - Math.min(0.5, wallW * 0.15)} z={0.5} />}
      <ContactShadows position={[0, 0.014, floorDepth / 2]} scale={[floorWidth, floorDepth]} opacity={0.45} blur={2.2} far={1} resolution={512} frames={shadows ? Infinity : 1} />

      {layout === "mural" ? <Mural /> : panels.map((p, i) => <MountedPanel key={p.id} panel={p} order={i} />)}

      {dims && (
        <>
          <DimLine length={wallW} text={format(wallW, unit)} size={text} position={room ? [0, wallH - text * 0.8, 0.05] : [0, wallH + text, 0]} />
          <DimLine
            length={wallH}
            text={format(wallH, unit)}
            size={text}
            position={room ? [-wallW / 2 + text * 0.8, wallH / 2, 0.05] : [-wallW / 2 - text, wallH / 2, 0]}
            rotation={[0, 0, Math.PI / 2]}
          />
          {room && (
            <DimLine
              length={depth}
              text={format(depth, unit)}
              size={text}
              labelAt={Math.max(0, depth / 2 - 1.3)}
              position={[wallW / 2 - text * 0.8, 0.03, depth / 2]}
              rotation={[-Math.PI / 2, 0, Math.PI / 2]}
            />
          )}
        </>
      )}
    </>
  );
}

function CameraRig({ api }: { api: RefObject<SceneApi | null> }) {
  const { camera, gl, scene, size, invalidate } = useThree();
  const controls = useThree((s) => s.controls) as unknown as Controls | null;
  const { wallW, wallH, space, depth } = useDesign();
  const aspect = size.width / size.height;

  useEffect(() => {
    const cam = camera as PerspectiveCamera;
    const tan = Math.tan(MathUtils.degToRad(cam.fov / 2));
    const fit = Math.max((wallH * 1.3) / 2 / tan, (wallW * 1.18) / 2 / (tan * aspect));
    api.current = {
      front: () => {
        cam.position.set(0, wallH / 2, fit);
        controls?.target.set(0, wallH / 2, 0);
        controls?.update();
        invalidate();
      },
      zoom: (k) => {
        if (!controls) return;
        cam.position.sub(controls.target).multiplyScalar(k).clampLength(controls.minDistance, controls.maxDistance).add(controls.target);
        controls.update();
        invalidate();
      },
      capture: () => {
        // Drawn and read in one go, so the canvas does not need to keep its buffer between frames.
        const hidden: Object3D[] = [];
        scene.traverse((o) => {
          if (o.name === "editor-only" && o.visible) hidden.push(o);
        });
        hidden.forEach((o) => (o.visible = false));
        gl.render(scene, camera);
        const url = gl.domElement.toDataURL("image/jpeg", 0.9);
        hidden.forEach((o) => (o.visible = true));
        invalidate();
        return url;
      },
    };
  }, [api, camera, controls, gl, scene, wallW, wallH, aspect, invalidate]);

  // Reframe when the space changes shape, not on every slider step.
  const [settled, setSettled] = useState({ wallW, wallH, depth });
  useEffect(() => {
    const t = setTimeout(() => setSettled({ wallW, wallH, depth }), 350);
    return () => clearTimeout(t);
  }, [wallW, wallH, depth]);
  useEffect(() => {
    if (!controls) return;
    const cam = camera as PerspectiveCamera;
    const tan = Math.tan(MathUtils.degToRad(cam.fov / 2));
    const fit = Math.max((settled.wallH * 1.4) / 2 / tan, (settled.wallW * 1.25) / 2 / (tan * aspect));
    const turn = space === "room" ? 0.16 : 0.42;
    cam.position.set(Math.sin(turn) * fit, settled.wallH * 0.56, Math.cos(turn) * fit);
    controls.target.set(0, settled.wallH * 0.47, 0);
    controls.maxDistance = fit * 2.2;
    controls.update();
    invalidate();
  }, [settled, space, controls, camera, aspect, invalidate]);
  return null;
}

/** Repaints the on-demand canvas whenever any design value changes. */
function Repaint() {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => useDesign.subscribe(() => invalidate()), [invalidate]);
  return null;
}

export default function DesignScene({ api, light }: { api: RefObject<SceneApi | null>; light: boolean }) {
  return (
    <Canvas frameloop="demand" dpr={light ? [1, 1.5] : [1, 2]} shadows={light ? false : "percentage"} camera={{ fov: 38, near: 0.05, far: 120, position: [1, 2, 8] }}>
      <Repaint />
      <Space shadows={!light} />
      <CameraRig api={api} />
      <OrbitControls
        makeDefault
        enableDamping={false}
        minDistance={0.4}
        minPolarAngle={0.35}
        maxPolarAngle={Math.PI / 2 + 0.05}
        minAzimuthAngle={-1.35}
        maxAzimuthAngle={1.35}
      />
    </Canvas>
  );
}
