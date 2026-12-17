// One rAF loop for the whole page. Lenis advances first, then every subscriber reads the
// page's progress and writes its own styles. Nothing goes through React state while scrolling.
import Lenis from 'lenis';
import { scroll } from './scroll.js';

export const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const range = (v, a, b) => clamp((v - a) / (b - a || 1));
export const smoothstep = (t) => t * t * (3 - 2 * t);
export const easeOutCubic = (t) => 1 - (1 - t) ** 3;

const subs = new Set();
let lenis = null;
let raf = 0;
let lastTime = 0;

export function startScroll() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduced) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 0.9 });
    if (typeof window !== 'undefined') window.__lenis = lenis;
  }
  const max = () =>
    Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

  const loop = (time) => {
    if (lenis) lenis.raf(time);
    const dt = lastTime ? Math.min(0.05, (time - lastTime) / 1000) : 1 / 60;
    lastTime = time;
    const p = clamp(window.scrollY / max());
    scroll.vel = (p - scroll.target) / dt;
    scroll.target = p;
    subs.forEach((fn) => fn(p, scroll.vel, dt));
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  return () => {
    cancelAnimationFrame(raf);
    lenis?.destroy();
    lenis = null;
  };
}

/** Run fn every frame of the one loop. Returns unsubscribe. */
export function onFrame(fn) {
  subs.add(fn);
  return () => subs.delete(fn);
}

/** Progress through a tall section whose child is position: sticky. */
export function pinProgress(el) {
  const rect = el.getBoundingClientRect();
  const vh = window.innerHeight;
  return { p: clamp(-rect.top / Math.max(1, rect.height - vh)), rect, vh };
}

/** Drive one section: only while it is on screen, and only when its progress moved. */
export function drive(section, render) {
  let last = -1;
  return onFrame(() => {
    if (!section) return;
    const { p, rect, vh } = pinProgress(section);
    if (rect.bottom < 0 || rect.top > vh) return;
    if (Math.abs(p - last) < 0.00005) return;
    last = p;
    render(p, rect, vh);
  });
}

export function scrollToTarget(hash) {
  const target = document.querySelector(hash);
  if (!target) return;
  if (lenis) lenis.scrollTo(target, { duration: 1.6 });
  else target.scrollIntoView();
}
