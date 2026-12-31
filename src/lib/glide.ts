import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/** Milliseconds each of the two smoothing stages lags behind the scrollbar. Higher is softer. */
const GLIDE = 340;

/** Calls `draw` with the smoothed scroll progress (0 to 1) through a tall section whose content is sticky. */
export function glideScroll(root: HTMLElement, draw: (progress: number) => void, snap?: ScrollTrigger.SnapVars) {
  gsap.registerPlugin(ScrollTrigger);
  const trigger = ScrollTrigger.create({ trigger: root, start: "top top", end: "bottom bottom", snap });
  // Two stages, so a wheel notch eases in as well as out instead of starting with a jolt.
  let lead = trigger.progress;
  let scrolled = lead;
  let drawn = -1;
  const tick = (_: number, deltaMs: number) => {
    const k = 1 - Math.exp(-deltaMs / GLIDE);
    lead += (trigger.progress - lead) * k;
    scrolled += (lead - scrolled) * k;
    if (Math.abs(trigger.progress - scrolled) + Math.abs(trigger.progress - lead) < 1e-5) lead = scrolled = trigger.progress;
    if (scrolled === drawn) return;
    drawn = scrolled;
    draw(scrolled);
  };
  gsap.ticker.add(tick);
  let travel: gsap.core.Tween | undefined;
  // The visitor's own scrolling always wins over a move started by a button.
  const release = () => void travel?.kill();
  addEventListener("wheel", release, { passive: true });
  addEventListener("touchstart", release, { passive: true });
  return {
    /** Scrolls so that `progress` is reached. `instantly` skips the glide. */
    to(progress: number, instantly = false) {
      release();
      const y = trigger.start + (trigger.end - trigger.start) * progress;
      if (!instantly) {
        const s = { y: window.scrollY };
        travel = gsap.to(s, { y, duration: 1.5, ease: "sine.inOut", onUpdate: () => window.scrollTo(0, s.y) });
        return;
      }
      window.scrollTo(0, y);
      trigger.update();
      lead = scrolled = progress;
    },
    stop() {
      release();
      removeEventListener("wheel", release);
      removeEventListener("touchstart", release);
      gsap.ticker.remove(tick);
      trigger.kill();
    },
  };
}
