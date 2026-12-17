export const scroll = { p: 0, target: 0, vel: 0, mobile: false, reduced: false };

export function initScroll() {
  const max = () =>
    Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const onScroll = () => {
    scroll.target = Math.min(1, Math.max(0, window.scrollY / max()));
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
  return () => {
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
  };
}

export const clamp01 = (v) => Math.min(1, Math.max(0, v));
export const smoothstep = (a, b, v) => {
  const t = clamp01((v - a) / (b - a || 1));
  return t * t * (3 - 2 * t);
};
