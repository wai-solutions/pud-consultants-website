// 60-year film: starts loading shortly before it is reached (so it does not slow the rest of the page),
// plays muted as soon as it is on screen, and respects a visitor's pause.
(() => {
  const v = document.querySelector('.film60-v'), btn = document.querySelector('.film60-sound');
  if (!v) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || !!(navigator.connection && navigator.connection.saveData);
  let auto = false, userPaused = false;
  v.muted = true;
  v.addEventListener('pause', () => { if (!auto) userPaused = true; auto = false; });
  v.addEventListener('play', () => { userPaused = false; });
  v.addEventListener('volumechange', () => { if (btn) btn.hidden = !v.muted && v.volume > 0; });
  if (btn) btn.addEventListener('click', () => { v.muted = false; v.volume = 1; v.currentTime = 0; v.play(); });
  if (calm || !('IntersectionObserver' in window)) return;
  const watch = () => {
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { v.preload = 'auto'; if (v.paused && v.readyState < 2) v.load(); o.disconnect(); } },
      { rootMargin: '150px 0px' }).observe(v);
    new IntersectionObserver(([e]) => {
      if (e.intersectionRatio >= 0.25) { if (!userPaused && !v.ended) v.play().catch(() => {}); }
      else if (!v.paused && v.muted) { auto = true; v.pause(); }
    }, { threshold: [0, 0.25] }).observe(v);
  };
  if (document.readyState === 'complete') watch(); else addEventListener('load', watch, { once: true });
})();
