// 60-year film: starts muted as soon as the page opens, and from the beginning when first seen.
// A visitor's pause is respected.
(() => {
  const v = document.querySelector('.film60-v'), btn = document.querySelector('.film60-sound');
  if (!v) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || !!(navigator.connection && navigator.connection.saveData);
  let auto = false, userPaused = false, visible = false, seen = false;
  v.muted = true;
  v.addEventListener('pause', () => { if (!auto && visible) userPaused = true; auto = false; });
  v.addEventListener('play', () => { userPaused = false; });
  v.addEventListener('volumechange', () => { if (btn) btn.hidden = !v.muted && v.volume > 0; });
  if (btn) btn.addEventListener('click', () => { v.muted = false; v.volume = 1; v.currentTime = 0; v.play(); });
  if (calm) { v.removeAttribute('autoplay'); v.preload = 'metadata'; v.pause(); return; }
  const play = () => v.play().catch(() => {});
  play();
  if (!('IntersectionObserver' in window)) return;
  new IntersectionObserver(([e]) => {
    visible = e.intersectionRatio >= 0.25;
    if (visible) {
      if (!seen) { seen = true; if (v.muted) v.currentTime = 0; }
      if (!userPaused && !v.ended) play();
    } else if (seen && !v.paused && v.muted) { auto = true; v.pause(); }
  }, { threshold: [0, 0.25] }).observe(v);
})();
