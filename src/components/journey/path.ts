import gsap from "gsap";

/** One freestanding wall. It shrinks to half its size each time, to fit the next artwork. */
export const WALL = { w: 12, h: 8, thick: 0.6 } as const;
export const sizes = [1, 0.5, 0.25, 0.125] as const;

export const journeyState = () => ({
  /** Which size the wall is at: 0 is the full 12×8 m, 3 is the last. Fractions are between sizes. */
  step: 0,
  /** Camera pulling back to the start at the end of the loop, 0 to 1. */
  back: 0,
  /** The last canvas shrinking away, 1 to 0. */
  left: 1,
  /** Height of the next full-size wall: below the floor until the end of the loop. */
  next: -WALL.h - 0.4,
  art0: 0, art1: 0, art2: 0, art3: 0,
  dims0: 0, dims1: 0, dims2: 0, dims3: 0,
});
export type Journey = ReturnType<typeof journeyState>;

const between = (a: number, b: number, t: number) => a * (b / a) ** t;

/**
 * Wall scale, camera and spotlight for one moment. Everything follows the same exponential curve, which the eye
 * reads as one constant zoom. The camera moves in slower than the wall shrinks, so the shrinking shows.
 */
export function pose(p: Journey) {
  const k = (p.step / 3) * (1 - p.back);
  return {
    s: 0.5 ** p.step * p.left,
    y: between(4.1, 0.95, k),
    z: between(17, 4.9, k),
    focus: between(1, 0.125, k),
    /** How far the wall stands in front of the spot where the next one rises. */
    front: 0.8 * Math.sin((Math.min(p.step, 1) * Math.PI) / 2),
  };
}

export const LOOP = 100;

/** Moves through the three shrinks without ever stopping: it only slows down as each artwork arrives. */
export function glide(t: number) {
  const x = (0.5 * t + 0.5 * t * t * (3 - 2 * t)) * 3;
  return (x - (0.8 * Math.sin(2 * Math.PI * x)) / (2 * Math.PI)) / 3;
}

/**
 * One pass of the loop, LOOP units long. It ends on the picture it starts with: a blank 12×8 m wall
 * in the same place, so the end joins the start.
 */
export function buildTimeline(p: Journey) {
  const t = gsap.timeline({ paused: true, defaults: { ease: "sine.inOut" } });
  t.to(p, { step: 3, duration: 66, ease: glide }, 12);
  // Each artwork washes on during the shrink towards its size; its measurements draw as it settles.
  [[2, 13, 4, 16], [23, 12, 32, 38], [42, 12, 50, 56], [58, 13, 69, 79]].forEach(([art, length, on, off], i) => {
    t.to(p, { [`art${i}`]: 1, duration: length }, art)
      .to(p, { [`dims${i}`]: 1, duration: 5 }, on)
      .to(p, { [`dims${i}`]: 0, duration: 4 }, off);
  });
  t.to(p, { back: 1, duration: 20 }, 78)
    .to(p, { next: 0, duration: 17 }, 79)
    .to(p, { left: 0, duration: 17 }, 81)
    .to({}, { duration: LOOP - 98 }, 98);
  return t;
}
