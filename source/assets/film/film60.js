// 60-year film: plays muted when it comes into view; a visitor's pause is respected.
(() => {
  const v = document.querySelector('.film60-v'), btn = document.querySelector('.film60-sound');
  if (!v) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let auto = false, userPaused = false;
  v.muted = true;
  v.addEventListener('pause', () => { if (!auto) userPaused = true; auto = false; });
  v.addEventListener('play', () => { userPaused = false; });
  v.addEventListener('volumechange', () => { if (btn) btn.hidden = !v.muted && v.volume > 0; });
  if (btn) btn.addEventListener('click', () => { v.muted = false; v.volume = 1; v.currentTime = 0; v.play(); });
  if (calm || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(([e]) => {
    if (e.intersectionRatio >= 0.25) { if (!userPaused && !v.ended) v.play().catch(() => {}); }
    else if (!v.paused && v.muted) { auto = true; v.pause(); }
  }, { threshold: [0, 0.25] }).observe(v);
})();
