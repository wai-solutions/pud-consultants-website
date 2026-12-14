// 60-year film: plays muted as soon as it is on screen, and respects a visitor's pause.
(() => {
  const v = document.querySelector('.film60-v'), btn = document.querySelector('.film60-sound');
  if (!v) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let auto = false, userPaused = false, visible = false;
  v.muted = true;
  // only a pause made while the film is on screen is the visitor's own; browsers also pause off-screen video
  v.addEventListener('pause', () => { if (!auto && visible) userPaused = true; auto = false; });
  v.addEventListener('play', () => { userPaused = false; });
  v.addEventListener('volumechange', () => { if (btn) btn.hidden = !v.muted && v.volume > 0; });
  if (btn) btn.addEventListener('click', () => { v.muted = false; v.volume = 1; v.currentTime = 0; v.play(); });
  if (calm || !('IntersectionObserver' in window)) return;
  const play = () => { if (visible && !userPaused && !v.ended && v.paused) v.play().catch(() => {}); };
  v.addEventListener('canplay', play);
  // if the browser blocked the automatic start, the first touch or click anywhere starts it
  ['touchend', 'click'].forEach(t => addEventListener(t, play, { passive: true }));
  new IntersectionObserver(([e]) => {
    visible = e.intersectionRatio >= 0.25;
    if (visible) play();
    else if (!v.paused && v.muted) { auto = true; v.pause(); }
  }, { threshold: [0, 0.25] }).observe(v);
})();
