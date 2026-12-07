/* ==========================================================================
   flow.js — how the page moves when you scroll.

   Three things, all of them from one idea: motion that is *driven* by the
   reader but not *slaved* to the wheel. A trackpad delivers a hundred jittery
   events; if every one of them writes a transform, the page shivers. So the
   scroll position is damped once, here, and everything that moves reads the
   damped value.

     1. damp()      one first-order lag on scrollY, shared by every subscriber
     3. word reveal section headings arrive one unit at a time

   The threshold for "settled" is a third of a device pixel: below that the
   loop stops entirely, so a page that is not moving costs nothing.
   ========================================================================== */
(function () {
  'use strict';

  var REDUCE = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;

  /* ---- 1. one damped scroll value -------------------------------------- */
  var FLOW = {
    y: 0,            /* damped */
    target: 0,       /* raw */
    subs: [],
    on: function (fn) { this.subs.push(fn); fn(this.y, this.y); }
  };

  var RATE = 11;     /* ≈ 95% in 260ms: enough lag to eat wheel jitter,
                      short enough that the type still feels attached */
  var ticking = false, last = 0;

  function read() {
    FLOW.target = window.pageYOffset || root.scrollTop || 0;
  }

  function tick(now) {
    if (!ticking) return;
    var dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
    last = now;

    var d = FLOW.target - FLOW.y;
    FLOW.y += d * (1 - Math.exp(-RATE * dt));
    if (Math.abs(d) < 0.34) FLOW.y = FLOW.target;

    for (var i = 0; i < FLOW.subs.length; i++) FLOW.subs[i](FLOW.y);

    if (FLOW.y === FLOW.target) { ticking = false; return; }
    requestAnimationFrame(tick);
  }

  function wake() {
    if (ticking || REDUCE) return;
    ticking = true;
    last = 0;
    requestAnimationFrame(tick);
  }

  window.addEventListener('scroll', function () {
    read();
    wake();
  }, { passive: true });
  window.addEventListener('resize', function () {
    read();
    if (REDUCE) { FLOW.y = FLOW.target; for (var i = 0; i < FLOW.subs.length; i++) FLOW.subs[i](FLOW.y); }
    else wake();
  }, { passive: true });

  read();
  FLOW.y = FLOW.target;
  if (REDUCE) {
    /* no lag, but the exit still has to be correct at the position we start in */
    window.addEventListener('scroll', function () {
      read(); FLOW.y = FLOW.target;
      for (var i = 0; i < FLOW.subs.length; i++) FLOW.subs[i](FLOW.y);
    }, { passive: true });
  }

  window.__flow = FLOW;

  /* ---- 3. headings arrive a unit at a time ------------------------------ */
  /* Latin splits on spaces. Chinese has none, so the unit is the character —
     which is also how it is read, one glyph after another. */
  var CJK = /[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef\u3000-\u303f]/;

  function units(text) {
    var out = [];
    var buf = '';
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      if (/\s/.test(ch)) {
        if (buf) { out.push(buf); buf = ''; }
        out.push(' ');
      } else if (CJK.test(ch)) {
        if (buf) { out.push(buf); buf = ''; }
        out.push(ch);
      } else {
        buf += ch;
      }
    }
    if (buf) out.push(buf);
    return out;
  }

  function split(el) {
    if (el.dataset.wm === '1') return;
    var text = (el.textContent || '').replace(/\s+/g, ' ').trim();
    if (!text) return;
    el.dataset.wm = '1';
    el.classList.add('rv-word');
    /* a heading that also carries the page-entrance class would fade up as a
       block while its characters rise separately — two motions for one line */
    el.classList.remove('rise', 'fade');
    el.style.removeProperty('--d');
    el.setAttribute('aria-label', text);
    el.textContent = '';

    var list = units(text), step = 0;
    for (var i = 0; i < list.length; i++) {
      var u = list[i];
      if (u === ' ') { el.appendChild(document.createTextNode(' ')); continue; }
      var mask = document.createElement('span');
      mask.className = 'wm';
      mask.setAttribute('aria-hidden', 'true');
      var inner = document.createElement('i');
      inner.textContent = u;
      inner.style.setProperty('--wd', (step * 46) + 'ms');
      mask.appendChild(inner);
      el.appendChild(mask);
      step++;
    }
  }

  function wireReveals() {
    if (REDUCE) return;

    var WORDS = '.sec-head h2, .closing h2, .page-head h1, #noteTitle';
    var BLOCKS = [
      '.sec-head .label', '.sec-head .lead', '.sec-head .sec-more',
      '.closing .closing-copy > p', '.closing .cta', '.closing .mail-hint',
      '.page-head .lead', '.page-head .label', '.note-back', '.note-date',
      '.about-body > p', '.contact-block', '.facts'
    ].join(',');

    var words = [].slice.call(document.querySelectorAll(WORDS));
    var blocks = [].slice.call(document.querySelectorAll(BLOCKS));
    var cards = [].slice.call(document.querySelectorAll('.work, .note-row'));

    /* the hero has its own entrance; nothing here may touch it */
    words = words.filter(function (el) { return !el.closest('.hero'); });
    blocks = blocks.filter(function (el) { return !el.closest('.hero'); });
    cards = cards.filter(function (el) { return !el.closest('.hero'); });

    for (var i = 0; i < words.length; i++) split(words[i]);

    /* within one group, siblings wait for each other in reading order */
    function stagger(list, step) {
      var byParent = new Map();
      list.forEach(function (el) {
        var key = el.parentElement;
        var arr = byParent.get(key) || [];
        arr.push(el);
        byParent.set(key, arr);
      });
      byParent.forEach(function (arr) {
        arr.forEach(function (el, i) {
          el.style.setProperty('--d', (i * step) + 'ms');
        });
      });
    }
    stagger(blocks, 80);
    stagger(cards, 90);

    blocks.forEach(function (el) { el.setAttribute('data-rv', 'up'); });
    cards.forEach(function (el) { el.setAttribute('data-rv', 'up'); });

    if (!('IntersectionObserver' in window)) {
      words.forEach(function (el) { el.classList.add('rv-in'); });
      blocks.concat(cards).forEach(function (el) { el.classList.add('rv-in'); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      for (var k = 0; k < entries.length; k++) {
        if (!entries[k].isIntersecting) continue;
        io.unobserve(entries[k].target);
        reveal(entries[k].target);
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.04 });

    /* The reveal borrows the element's `transition`, which the card rows and
       the work links also use for their own hover state. Hand the transition
       back once the entrance is over, or hovering a note would snap. Headings
       only carry the marker class and have nothing to hand back.
       transitionend is the fast path; the timer is there because a transition
       that is interrupted (or that Chrome decides not to report, which happens
       when the element is scrolled past mid-flight) would otherwise leave the
       row permanently wearing the entrance transition. */
    function release(el) {
      if (!el.hasAttribute('data-rv')) return;
      el.removeAttribute('data-rv');
      el.classList.remove('rv-in');
      el.style.removeProperty('--d');
    }

    function reveal(el) {
      el.classList.add('rv-in');
      if (!el.hasAttribute('data-rv')) return;
      el.addEventListener('transitionend', function done(e) {
        if (e.propertyName !== 'transform' || e.target !== el) return;
        el.removeEventListener('transitionend', done);
        release(el);
      });
      setTimeout(function () { release(el); }, 1900);
    }

    words.concat(blocks, cards).forEach(function (el) { io.observe(el); });
  }

  /* ---- go --------------------------------------------------------------- */
  function boot() {
    if (!document.querySelector(".home-page,.page-head,.project-main")) wireReveals();
  }

  /* the cards and the note body are built from content.json, so the nodes this
     needs do not exist until that fetch lands */
  var ready = window.__contentReady || Promise.resolve();
  ready.then(boot, boot);
})();
