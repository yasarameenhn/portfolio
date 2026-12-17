/** Watches [data-reveal] inside root, including elements added later. Returns stop(). */
export function watchReveals(root = document) {
  if (!('IntersectionObserver' in window)) {
    root.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-in'));
    return () => {};
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }
    },
    { rootMargin: '0px 0px -10% 0px' }
  );
  const watch = () =>
    root.querySelectorAll('[data-reveal]:not(.is-in)').forEach((el) => io.observe(el));
  watch();
  const mo = new MutationObserver(watch);
  mo.observe(root === document ? document.body : root, { childList: true, subtree: true });
  // If anything goes wrong, nothing stays hidden.
  const fallback = setTimeout(() => {
    root.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-in'));
  }, 2000);
  return () => {
    clearTimeout(fallback);
    mo.disconnect();
    io.disconnect();
  };
}
