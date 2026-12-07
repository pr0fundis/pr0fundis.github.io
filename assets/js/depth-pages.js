/* The document supplies the scroll distance. Each exhibit stays on the optical
   axis; long passages get extra reading distance at full size. */
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const body = document.body;
const hero = document.querySelector('#hero');
const gallery = document.querySelector('#galleryBand');
const scenes = [];
const restores = [];
const clamp = x => Math.max(0, Math.min(1, x));
function smooth(a, b, x) {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}
let opening = 0, frame = 0, observer, dust, context, viewH, viewW;
let current = -1;
const select = (s, root = document) => Array.from(root.querySelectorAll(s));

function scene(nodes, parent = nodes[0]?.parentElement, kind = '') {
  nodes = nodes.filter(Boolean);
  if (!nodes.length || !parent) return;
  const rail = document.createElement('div');
  const windowEl = document.createElement('div');
  const plane = document.createElement('div');
  rail.className = 'depth-rail';
  windowEl.className = 'depth-window';
  plane.className = 'depth-plane ' + kind;
  const first = nodes[0];
  let before = first;
  while (before && before.parentElement !== parent) before = before.parentElement;
  parent.insertBefore(rail, before);
  windowEl.append(plane);
  rail.append(windowEl);
  nodes.forEach(node => {
    const marker = document.createComment('reading position');
    node.before(marker);
    restores.push(() => marker.replaceWith(node));
    plane.append(node);
  });
  scenes.push({ rail, windowEl, plane, start: 0, extra: 0, end: 0 });
}

// Individual glyphs shear, turn and stretch by different amounts across the
// same baseline. At the reading plane their transform is exactly the identity.
function bendText(el) {
  const reader = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const texts = [];
  while (reader.nextNode()) {
    if (reader.currentNode.textContent.trim()) texts.push(reader.currentNode);
  }
  const count = texts.reduce((n, node) => n + Array.from(node.data).length, 0);
  let index = 0;
  texts.forEach(node => {
    const line = document.createElement('span');
    line.className = 'gravity-line';
    const readable = document.createElement('span');
    readable.className = 'gravity-readable';
    readable.textContent = node.data;
    line.append(readable);
    for (const ch of node.data) {
      const u = index++ / Math.max(1, count - 1);
      const a = u * 2 - 1;
      const glyph = document.createElement('span');
      glyph.className = 'gravity-glyph';
      glyph.setAttribute('aria-hidden', 'true');
      glyph.textContent = ch === ' ' ? '\u00a0' : ch;
      glyph.style.cssText = '--gx:' + (a * .85) + 'em;--gy:' + (Math.sin(u * Math.PI * 1.35) * .94 - .35) +
        'em;--turn:' + (26 * a) + 'deg;--shear:' + (a * 29) + 'deg;--stretch:' + (.62 * (1 - u)) + ';';
      line.append(glyph);
    }
    node.replaceWith(line);
    restores.push(() => line.replaceWith(node));
  });
}

function compose() {
  const header = document.querySelector('.page-head');
  if (header) scene([header.querySelector('.wrap')], header, 'depth-intro');
  const grid = document.querySelector('.works-grid');
  if (grid) {
    const head = grid.parentElement.querySelector('.sec-head');
    select('.work', grid).forEach((card, i) =>
      scene(i === 0 && head ? [head, card] : [card], grid.parentElement, 'depth-work'));
  }
  const notes = document.querySelector('#notes .wrap');
  if (notes) {
    scene(select('.sec-head,.notes-portal', notes), notes);
    scene([notes.querySelector('.notes-list')], notes);
  }
  const closing = document.querySelector('#closing');
  if (closing) scene([closing.querySelector('.closing-grid')], closing);
  const about = document.querySelector('.about-grid');
  if (about) {
    scene([about.querySelector('.about-body')], about);
    scene([about.querySelector('aside')], about);
  }
  const prose = document.querySelector('#noteBody');
  if (prose) {
    const paras = Array.from(prose.children);
    for (let i = 0; i < paras.length; i += 3) scene(paras.slice(i, i + 3), prose, 'depth-prose');
    const nav = document.querySelector('.note-nav:not([hidden])');
    if (nav) scene([nav]);
  }
  const project = document.querySelector('.project-main');
  if (project) {
    scene(select('#projectLabel,#projectTitle,#projectDesc', project), project, 'depth-project');
    const figure = project.querySelector('#projectVisual:not([hidden])');
    if (figure) scene([figure], project);
    scene(select('#projectStory:not([hidden]),.project-back:not([hidden])', project), project, 'depth-project');
  }
  const footer = document.querySelector('.footer');
  if (footer) scene([footer.querySelector('.wrap')], footer);
  select('.headline .rise, .hero .lede, .depth-plane h1, .depth-plane h2, .depth-plane h3, .depth-plane .lead, .depth-plane .note-main .t, .depth-prose p, .depth-plane .notes-portal-copy strong, .depth-plane .project-intro, .depth-plane .about-body p').forEach(bendText);
}

function measure() {
  if (!scenes.length) return;
  const h = scenes[0].windowEl.clientHeight;
  viewH = h;
  viewW = document.documentElement.clientWidth;
  const heights = scenes.map(s => s.plane.offsetHeight);
  scenes.forEach((s, i) => {
    s.extra = Math.max(0, heights[i] - h + 112);
    s.rail.style.height = (s.extra + (i === scenes.length - 1 ? innerHeight : h)) + 'px';
  });
  scenes.forEach(s => {
    s.start = s.rail.getBoundingClientRect().top + scrollY;
    s.end = s.start + s.extra;
  });
  opening = hero ? hero.parentElement.getBoundingClientRect().bottom + scrollY - hero.offsetHeight : 0;
  const dpr = Math.min(devicePixelRatio || 1, 1.5);
  dust.width = Math.round(viewW * dpr);
  dust.height = Math.round(viewH * dpr);
  context?.setTransform(dpr, 0, 0, dpr, 0, 0);
  paint();
}

function drawDust(y, intensity) {
  if (!context) return;
  context.clearRect(0, 0, viewW, viewH);
  if (hero && y < opening * .68) return;
  const travel = y / viewH;
  const span = Math.max(viewW, viewH);
  for (let i = 0; i < 100; i++) {
    const z = 1 - ((i * .618034 + travel * .24) % 1);
    const angle = i * 2.39996 + z * .36;
    const r = span * (.046 + .08 * ((i * .389) % 1)) / (.06 + z);
    const dx = Math.cos(angle), dy = Math.sin(angle) * .82;
    const x = viewW * .5 + r * dx, py = viewH * .5 + r * dy;
    const length = 1.1 + intensity * 4 / (.28 + z);
    context.strokeStyle = 'rgba(207,193,236,' + ((.22 + intensity * .40) * (1 - z)) + ')';
    context.beginPath();
    context.moveTo(x, py);
    context.lineTo(x + dx * length, py + dy * length);
    context.stroke();
  }
}

function paint() {
  frame = 0;
  if (!scenes.length) return;
  const y = window.scrollY;
  let intensity = 0;
  current = -1;
  if (hero) {
    const first = scenes[0].start;
    const leave = clamp((y - opening) / Math.max(1, first - opening));
    const capture = smooth(.01, .36, y / Math.max(1, opening));
    hero.style.setProperty('--bend', capture);
    hero.style.setProperty('--orbit-past', 1 + 2.1 * smooth(.03, .82, leave));
    hero.style.setProperty('--orbit-fade', 1 - smooth(.12, .74, leave));
    gallery.inert = leave > .45;
    gallery.style.visibility = leave > .78 ? 'hidden' : '';
  }
  scenes.forEach((s, i) => {
    const from = i ? scenes[i - 1].end : opening;
    const to = i + 1 < scenes.length ? scenes[i + 1].start : s.end + viewH;
    const phase = y < s.start ? (y - s.start) / Math.max(1, s.start - from)
      : Math.max(0, y - s.end) / Math.max(1, to - s.end);
    const visible = phase > -.98 && phase < .78;
    s.windowEl.hidden = !visible;
    const interactive = phase >= -.48 && phase < .52;
    s.plane.inert = !interactive;
    if (interactive) current = i;
    if (!visible) return;
    const t = smooth(.10, 1, Math.abs(phase));
    const entering = phase < 0;
    const scale = entering ? 1 / (1 + 3.7 * t) : 1 / (1 - .79 * t);
    const alpha = entering ? 1 - smooth(.36, .98, -phase) : 1 - smooth(.12, .68, phase);
    const overflowOffset = s.extra / 2 - Math.max(0, Math.min(s.extra, y - s.start));
    s.plane.style.transform = 'translate3d(0,' + overflowOffset + 'px,0) scale(' + scale + ')';
    s.plane.style.opacity = alpha;
    s.plane.style.setProperty('--bend', (entering ? -1 : 1) * smooth(.09, .60, Math.abs(phase)));
    s.windowEl.style.zIndex = entering ? '2' : '3';
    intensity = Math.max(intensity, Math.sin(Math.min(1, Math.abs(phase)) * Math.PI));
  });
  drawDust(y, intensity);
}
function schedule() {
  if (!frame && scenes.length) frame = requestAnimationFrame(paint);
}

function decodeFragment(hash) {
  try { return decodeURIComponent(hash.slice(1)); } catch { return ''; }
}
function mount() {
  if (reduced.matches || scenes.length) return;
  const fragment = document.getElementById(decodeFragment(location.hash));
  const atFragment = fragment && Math.abs(fragment.getBoundingClientRect().top) < 48;
  compose();
  if (!scenes.length) return;
  body.classList.add('depth-mode');
  dust = document.createElement('canvas');
  dust.className = 'depth-dust';
  dust.setAttribute('aria-hidden', 'true');
  body.prepend(dust);
  context = dust.getContext('2d');
  measure();
  observer = new ResizeObserver(measure);
  scenes.forEach(s => observer.observe(s.plane));
  if (hero) observer.observe(hero.parentElement);
  const navigation = performance.getEntriesByType('navigation')[0];
  if (fragment && (atFragment || scrollY < 2 || navigation?.type === 'navigate')) {
    visitFragment();
  }
}
function unmount() {
  if (!scenes.length) return;
  observer.disconnect();
  const anchor = scenes[Math.max(0, current)]?.plane.firstElementChild;
  const wasReading = scrollY > innerHeight;
  body.classList.remove('depth-mode');
  for (const restore of restores.reverse()) restore();
  restores.length = 0;
  scenes.forEach(s => s.rail.remove());
  scenes.length = 0;
  dust.remove();
  if (gallery) { gallery.inert = false; gallery.style.visibility = ''; }
  if (anchor && wasReading) anchor.scrollIntoView({block:'center', behavior:'instant'});
}

// Tab traverses the same document order even when the next link is several
// camera stops away. Ordinary arrow keys, touch and wheel retain native scrolling.
document.addEventListener('keydown', e => {
  if (e.key !== 'Tab' || !scenes.length || e.ctrlKey || e.metaKey || e.altKey) return;
  const focus = document.activeElement;
  const i = scenes.findIndex(s => s.plane.contains(focus));
  const direction = e.shiftKey ? -1 : 1;
  const links = s => select('a[href],button,[tabindex="0"]', s).filter(el => !el.closest('[hidden]'));
  if (i >= 0) {
    const list = links(scenes[i].plane);
    if (focus !== (e.shiftKey ? list[0] : list[list.length - 1])) return;
  } else if (current >= 0 || !hero || !hero.contains(focus) || direction < 0 || focus !== links(hero).filter(el => !el.closest('[inert]')).at(-1)) return;
  for (let j = i + direction; j >= 0 && j < scenes.length; j += direction) {
    const list = links(scenes[j].plane);
    if (!list.length) continue;
    e.preventDefault();
    window.scrollTo({top: scenes[j].start, behavior:'instant'});
    paint();
    list[direction < 0 ? list.length - 1 : 0].focus({preventScroll:true});
    return;
  }
});
function visitFragment() {
  if (!scenes.length) return;
  const target = document.getElementById(decodeFragment(location.hash));
  if (!target) return;
  const s = scenes.find(panel => target.contains(panel.rail) || panel.plane.contains(target));
  if (s || target === hero) {
    window.scrollTo({top: s ? s.start : 0, behavior: 'instant'});
    paint();
  }
}
window.addEventListener('hashchange', visitFragment);
window.addEventListener('scroll', schedule, {passive:true});
window.addEventListener('resize', measure);
window.addEventListener('pageshow', () => { if (scenes.length) measure(); });
reduced.addEventListener('change', () => reduced.matches ? unmount() : mount());
export function start() { mount(); }
