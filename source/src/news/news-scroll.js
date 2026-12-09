/* PUD Consultants · News and events — immersive scroll engine
   Needs js/vendor/gsap.min.js + js/vendor/ScrollTrigger.min.js (loaded before this file).
   Falls back to a calm static page when motion is reduced or GSAP is missing. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var main = $('.nw');
  if (!main) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var G = window.gsap, ST = window.ScrollTrigger;
  var motion = !reduce && G && ST;
  var AR = 576 / 1862;          // width / height of the PUD 60 Years mark
  var OY = 0.15;                // zoom origin, inside the solid top block of the mark

  /* ---- menu fallback (the live site's app.js already handles the burger) ---- */
  if (!$('script[src*="app.js"]')) {
    var nav = $('header.nav'), bg = $('.burger');
    if (nav && bg) bg.addEventListener('click', function () {
      var o = nav.classList.toggle('open'); bg.setAttribute('aria-expanded', o);
      var ul = $('ul', nav); if (ul) ul.style.transform = o ? 'none' : '';
    });
  }

  /* ---- hero geometry: the mark sits in the centre of the screen ---- */
  var stage = $('#nwStage');
  var geo = {};
  function measure() {
    var vw = window.innerWidth, vh = window.innerHeight;
    var mh0 = Math.min(vh * 0.66, vw * 0.9 / AR, 700);
    var my0 = (vh - mh0) / 2;
    if (vw < 700) {                              // phones: fit the stacked title and the mark below the header (and the announcement strip)
      var hd = document.querySelector('header.nav'), hb = hd ? Math.max(72, hd.getBoundingClientRect().bottom) : 72;
      mh0 = Math.max(200, Math.min(vh - hb - 260, 420));
      my0 = hb + (vh - hb - mh0) / 2 - 10;
      stage.style.setProperty('--hb', (hb - 20) + 'px');
    }
    var py = my0 + OY * mh0;
    var mhF = Math.max(vw / AR * 1.12, py / (OY - 0.01), (vh - py) / (0.29 - OY)) * 1.04;
    geo = { vw: vw, vh: vh, mh0: mh0, py: py, mhF: mhF };
    stage.style.setProperty('--lw', (mh0 * AR) + 'px');
    stage.style.setProperty('--lh', mh0 + 'px');
    zoom(geo.z || 0);
  }
  function zoom(t) {
    geo.z = t;
    var mh = geo.mh0 * Math.pow(geo.mhF / geo.mh0, t);
    stage.style.setProperty('--mh', mh + 'px');
    stage.style.setProperty('--my', (geo.py - OY * mh) + 'px');
  }
  measure();

  /* ---- every stage section the same height (the tallest one sets it) ---- */
  var stages = $$('.nw-st');
  function equalize() {
    stages.forEach(function (s) { s.style.minHeight = ''; });
    var hMax = 0;
    stages.forEach(function (s) { hMax = Math.max(hMax, s.getBoundingClientRect().height); });
    stages.forEach(function (s) { s.style.minHeight = Math.ceil(hMax) + 'px'; });
  }
  equalize();
  window.addEventListener('load', function () { equalize(); if (window.ScrollTrigger) window.ScrollTrigger.refresh(); });
  var eqT; window.addEventListener('resize', function () { clearTimeout(eqT); eqT = setTimeout(equalize, 150); });

  /* ---- statement split into words ---- */
  var say = $('#nwSay');
  if (say) say.innerHTML = say.textContent.split(' ').map(function (w) { return '<span class="w">' + w + '</span>'; }).join(' ');

  /* ---- SHARE Egypt countdown (Cairo time, UTC+2) ---- */
  var cd = $('#nwCd');
  var start = Date.parse('2026-12-13T09:00:00+02:00'), end = Date.parse('2026-12-14T20:00:00+02:00'), iv;
  function tick() {
    var now = Date.now();
    if (now >= end) { cd.textContent = 'Held on 13 and 14 December 2026'; clearInterval(iv); return; }
    if (now >= start) { cd.textContent = 'Live now at the Grand Egyptian Museum'; return; }
    var t = (start - now) / 1000, v = { d: Math.floor(t / 86400), h: Math.floor(t % 86400 / 3600), m: Math.floor(t % 3600 / 60), s: Math.floor(t % 60) };
    Object.keys(v).forEach(function (k) { var el = $('[data-u="' + k + '"]', cd); if (el) el.textContent = String(v[k]).padStart(2, '0'); });
  }
  if (cd) { tick(); iv = setInterval(tick, 1000); }

  /* ---- chapter index (active dot) ---- */
  var idx = $('#nwIdx'), links = $$('a', idx);
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle('act', a.getAttribute('href') === '#' + e.target.id); }); });
  }, { rootMargin: '-45% 0px -45% 0px' });
  $$('.nw-st, #archive').forEach(function (el) { io.observe(el); });
  var seen = {};
  var ioOn = new IntersectionObserver(function (es) {
    es.forEach(function (e) { seen[e.target.id] = e.isIntersecting; });
    idx.classList.toggle('on', Object.keys(seen).some(function (k) { return seen[k]; }));
  }, { rootMargin: '-50% 0px -50% 0px' });
  $$('.nw-st, #archive').forEach(function (el) { ioOn.observe(el); });

  function count(el) {
    var n = +el.dataset.n, f = +(el.dataset.from || 0);
    if (!motion) { el.textContent = n; return; }
    var o = { v: f }; G.to(o, { v: n, duration: 1.6, ease: 'power2.out', onUpdate: function () { el.textContent = Math.round(o.v); } });
  }

  if (!motion) {
    main.classList.add('nw-static');
    $$('[data-n]').forEach(count);
    return;
  }

  G.registerPlugin(ST);
  $$('[data-n]').forEach(function (el) { el.textContent = el.dataset.from || 0; });

  /* =========== HERO: mark centre-stage, photos drift past, then the mark opens =========== */
  G.set('#nwPhoto', { opacity: 0 });
  /* opening animation — stopped the moment the reader starts scrolling */
  var intro = [
    G.from('.nw-h1', { opacity: 0, scale: 1.06, duration: 1.3, ease: 'expo.out', delay: .25 }),
    G.from('#nwWhite', { clipPath: 'inset(50% 0% 50% 0%)', duration: 1.2, ease: 'expo.inOut' }),
    G.from('#nwLede, #nwCue', { y: 24, filter: 'blur(6px)', duration: 1, delay: .7, stagger: .1 })
  ];
  function endIntro() { intro.forEach(function (t) { if (t) { t.progress(1); t.kill(); } }); intro = []; }

  var z = { t: 0 };
  var hero = G.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: '#nwHero', start: 'top top', end: '+=320%', scrub: 0.7, pin: true, anticipatePin: 1, onUpdate: function (self) { if (intro.length && self.progress > 0.001) endIntro(); } }
  });
  hero
    .fromTo('#nwCue, #nwLede', { opacity: 1 }, { opacity: 0, duration: .08, immediateRender: false }, 0)
    .fromTo('.nw-h1 .l', { xPercent: 0, opacity: 1 }, { xPercent: -40, opacity: 0, duration: .3, immediateRender: false }, .05)
    .fromTo('.nw-h1 .r', { xPercent: 0, opacity: 1 }, { xPercent: 40, opacity: 0, duration: .3, immediateRender: false }, .05);
  $$('.nw-fly img').forEach(function (img) {
    var s = +img.dataset.s;
    hero.fromTo(img, { y: 0, opacity: 0 }, { y: function () { return -geo.vh * 1.55 * s; }, duration: .5 }, 0.02)
        .to(img, { opacity: 1, duration: .08 }, 0.04)
        .to(img, { opacity: 0, duration: .08 }, .42);
  });
  hero
    .to('#nwPhoto', { opacity: 1, duration: .14 }, .3)
    .fromTo('#nwWhite', { opacity: 1 }, { opacity: 0, duration: .14, immediateRender: false }, .36)
    .to(z, { t: 1, duration: .45, ease: 'power2.in', onUpdate: function () { zoom(z.t); } }, .48)
    .to('#nwPhoto', { '--shade': 1, duration: .1 }, .86)
    .fromTo('#nwAfter', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .1 }, .9);

  ST.addEventListener('refreshInit', function () { measure(); });

  /* =========== intro =========== */
  G.to('#nwSay .w', { opacity: 1, stagger: .05, ease: 'none', scrollTrigger: { trigger: '#nwSay', start: 'top 80%', end: 'bottom 45%', scrub: true } });
  $$('[data-n]').forEach(function (el) { ST.create({ trigger: el, start: 'top 90%', once: true, onEnter: function () { count(el); } }); });

  /* giant city names: letters rise, then drift sideways */
  $$('[data-split]').forEach(function (el) {
    el.innerHTML = el.textContent.split('').map(function (c) { return '<span>' + c + '</span>'; }).join('');
    G.from($$('span', el), { yPercent: 100, opacity: 0, stagger: .045, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 86%' } });
  });

  $$('.nw-rv, .nw-rows li').forEach(function (el) {
    G.from(el, { y: 36, opacity: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
  });

  /* image parallax inside masks */
  $$('[data-par]').forEach(function (img) {
    G.fromTo(img, { yPercent: 0 }, { yPercent: +img.dataset.par, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* the route line draws itself, stop by stop */
  G.fromTo('#nwRt', { '--rt': 0 }, { '--rt': 1, ease: 'none', scrollTrigger: { trigger: '#nwRt', start: 'top 85%', end: 'bottom 55%', scrub: true } });
  G.from('#nwRt li', { y: 30, opacity: 0, stagger: .12, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: '#nwRt', start: 'top 85%' } });

  /* =========== every stage: photo opens from a frame, image drifts inside =========== */
  $$('.nw-st-ph').forEach(function (f) {
    G.fromTo(f, { clipPath: 'inset(14% 10% 14% 10% round 3px)' }, { clipPath: 'inset(0% 0% 0% 0% round 3px)', ease: 'none', scrollTrigger: { trigger: f, start: 'top 92%', end: 'center 55%', scrub: true } });
  });

  /* =========== outro: the mark returns between 1966 and 2026 =========== */
  G.timeline({ scrollTrigger: { trigger: '#nwOut', start: 'top 85%', end: 'center 55%', scrub: 0.8 } })
    .fromTo('.nw-out-logo', { scale: .55, opacity: 0 }, { scale: 1, opacity: 1, ease: 'none' }, 0)
    .fromTo('.nw-y.l', { xPercent: -60, opacity: 0 }, { xPercent: 0, opacity: 1, ease: 'none' }, 0)
    .fromTo('.nw-y.r', { xPercent: 60, opacity: 0 }, { xPercent: 0, opacity: 1, ease: 'none' }, 0);

  /* logo gauge in the chapter index fills as you read */
  G.to('#nwGauge', { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.nw-st', start: 'top 50%', endTrigger: '#archive', end: 'bottom 50%', scrub: true } });

  window.addEventListener('load', function () { ST.refresh(); });
})();
