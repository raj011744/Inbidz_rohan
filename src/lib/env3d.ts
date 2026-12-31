"use client";

import { useSyncExternalStore } from "react";

let webgl: boolean | undefined;
function hasWebGL() {
  if (webgl === undefined) {
    try {
      const gl = document.createElement("canvas").getContext("webgl2");
      webgl = !!gl;
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      webgl = false;
    }
  }
  return webgl;
}

function subscribeTo(query: string) {
  return (cb: () => void) => {
    const m = matchMedia(query);
    m.addEventListener("change", cb);
    return () => m.removeEventListener("change", cb);
  };
}
const MOTION = "(prefers-reduced-motion: reduce)";
const LIGHT = "(pointer: coarse), (max-width: 768px)";
const never = () => () => {};
const onMotion = subscribeTo(MOTION);
const onLight = subscribeTo(LIGHT);

/** null while rendering on the server and hydrating. */
export const useWebGL = () => useSyncExternalStore<boolean | null>(never, hasWebGL, () => null);
export const useReducedMotion = () => useSyncExternalStore(onMotion, () => matchMedia(MOTION).matches, () => false);
/** Phones and tablets: no reflections or shadows, lower pixel ratio. */
export const useLightTier = () => useSyncExternalStore(onLight, () => matchMedia(LIGHT).matches, () => false);
