/* The existing satellite, the horizon, and the gallery share one scroll distance.
   The horizon is painted only when the eye moves. No wheel or touch interception. */
(function () {
  'use strict';
  const hero = document.getElementById('hero');
  const canvas = document.getElementById('horizonCanvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const pin = hero.parentElement;
  const stage = hero.querySelector('.stage');
  const mark = document.getElementById('markCanvas');
  const gallery = document.getElementById('galleryBand');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const tau = 2 * Math.PI;
  function ramp(a, b, v) {
    const x = Math.min(1, Math.max(0, (v - a) / (b - a)));
    return x * x * (3 - 2 * x);
  }

  // The disk is a transparent, pre-rendered texture. Scrolling only changes
  // the projection, keeping its fine grain inexpensive on touch devices.
  const texture = new Image();
  texture.onload = function () { last = -1; schedule(); };
  let width, height, startX, startY, distance, top, frame = 0, last = -1;
  let active = false;
  function paint() {
    frame = 0;
    if (!active) return;
    const p = Math.min(1, Math.max(0, (window.scrollY - top) / distance));
    if (p === last) return;
    last = p;
    const align = ramp(.16, .72, p);
    const x = startX + (width / 2 - startX) * align;
    const y = startY + (height / 2 - startY) * align;
    const appear = ramp(.02, .33, p);
    const approach = ramp(.15, .95, p);
    const size = Math.min(width * .93, height * 1.29) * (.40 + .65 * appear) / (1 - .955 * approach);
    mark.captureProgress = ramp(0, .24, p);
    hero.style.setProperty('--mark-light', 1 - ramp(.16, .44, p));
    hero.style.setProperty('--word-light', 1 - ramp(0, .24, p));
    hero.style.setProperty('--copy-light', 1 - ramp(.12, .45, p));
    hero.style.setProperty('--stage-visibility', p >= .46 ? 'hidden' : 'visible');
    stage.inert = p >= .46;
    const galleryLight = ramp(.48, .76, p);
    gallery.orbitLight = ramp(.65, .85, p);
    hero.style.setProperty('--gallery-display', p > .34 ? 'block' : 'none');
    hero.style.setProperty('--gallery-light', galleryLight);
    hero.style.setProperty('--gallery-visibility', galleryLight > 0 ? 'visible' : 'hidden');
    hero.style.setProperty('--gallery-scale', .018 + .982 * ramp(.52, .995, p));
    hero.style.setProperty('--gallery-x', (x - width / 2) + 'px');
    hero.style.setProperty('--gallery-y', (y - height / 2) + 'px');
    gallery.classList.toggle('is-near', p >= .95);

    ctx.clearRect(0, 0, width, height);
    if (p === 1) return;
    const light = (.13 + .87 * appear) * (1 - ramp(.74, .965, p));
    ctx.globalAlpha = light;
    if (texture.naturalWidth) ctx.drawImage(texture, x - size / 2, y - size * 310 / 960, size, size * 620 / 960);
    // Near motes cross the frame edges. More distant dust curves into the pupil.
    const reach = Math.hypot(width, height) * .55;
    const dustLight = ramp(.06, .34, p) * (1 - ramp(.72, .98, p));
    for (let i = 0; i < 130 && dustLight > 0; i++) {
      const depth = ((i * .618033989) % 1);
      const near = i % 4 === 0;
      const r = near ? (.09 + depth) / (1 - .89 * approach)
                     : (.07 + depth) * (1 - .80 * approach);
      const a = i * 2.39996323 + (near ? .03 : .92 * (1 - depth)) * approach;
      const dx = Math.cos(a), dy = Math.sin(a);
      const px = x + reach * r * dx, py = y + reach * r * dy * .8;
      if (px < 0 || px > width || py < 0 || py > height) continue;
      const streak = near ? 1 + 9 * approach : 1;
      ctx.globalAlpha = dustLight * (near ? .52 : .29);
      ctx.strokeStyle = near ? '#e9def6' : '#ac91c4';
      ctx.lineWidth = near ? 1.35 : .85;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + dx * streak, py + dy * streak);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function schedule() {
    if (active && !frame) frame = requestAnimationFrame(paint);
  }
  function measure() {
    const compact = window.innerWidth <= 900;
    active = !reduced.matches && (compact ? window.innerHeight >= 570 : window.innerHeight >= 460);
    document.body.classList.toggle('has-descent', active);
    stage.inert = false;
    mark.captureProgress = 0;
    last = -1;
    if (!active) { gallery.orbitLight = 1; return; }
    if (!texture.src) texture.src = 'assets/brand/horizon.webp';
    const box = hero.getBoundingClientRect();
    const origin = mark.getBoundingClientRect();
    width = hero.clientWidth;
    height = hero.clientHeight;
    startX = origin.left + origin.width / 2 - box.left;
    startY = origin.top + origin.height / 2 - box.top;
    top = pin.getBoundingClientRect().top + window.scrollY;
    distance = Math.max(1, pin.offsetHeight - height);
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    paint();
  }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', measure);
  window.addEventListener('pageshow', measure);
  reduced.addEventListener('change', measure);
  measure();
})();
