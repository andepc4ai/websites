import { createHair } from './hair.js';
import { SALON, SERVICES, COLOURS, PHOTOS, SMALL, T, pricesConfirmed } from './content.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = t => t * t * (3 - 2 * t);

let lang = 'en';
try { lang = localStorage.getItem('eq-lang') === 'te' ? 'te' : 'en'; } catch {}
const t = k => T[lang][k];
const name = o => o[lang];
const picked = new Set();
const look = { len: 0.86, wave: 0.35, colour: 0 };

const wa = text => `https://wa.me/${SALON.whatsapp}?text=${encodeURIComponent(text)}`;
const inr = n => '₹' + n.toLocaleString('en-IN');

/* ---------- words ---------- */
function applyLang() {
  root.lang = lang;
  $$('[data-t]').forEach(e => { e.textContent = t(e.dataset.t); });
  $$('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  $$('[data-book]').forEach(a => { a.href = wa(t('msgHi') + t('msgBook')); });
  $$('.sample').forEach(e => { e.hidden = pricesConfirmed; });
  renderMenu(); renderVisit(); renderMentions(); renderColours(); renderLook(); renderOpen();
  layout();
}
$$('.lang button').forEach(b => b.addEventListener('click', () => {
  lang = b.dataset.lang;
  try { localStorage.setItem('eq-lang', lang); } catch {}
  applyLang();
}));

/* ---------- photos: small copy first, then the full one ---------- */
$$('[data-photo]').forEach(img => {
  const k = img.dataset.photo, full = new Image();
  img.src = SMALL[k];
  full.onload = () => { img.src = PHOTOS[k]; };
  full.src = PHOTOS[k];
});

/* ---------- hair studio ---------- */
const lenName = () => t('lens')[look.len < 0.64 ? 0 : look.len < 0.78 ? 1 : look.len < 0.92 ? 2 : 3];
const waveName = () => t('waves')[look.wave < 0.2 ? 0 : look.wave < 0.62 ? 1 : 2];
function renderColours() {
  const box = $('#colours');
  box.replaceChildren(...COLOURS.map((c, i) => {
    const l = document.createElement('label');
    l.innerHTML = `<input type="radio" name="colour" value="${i}"><span class="chip"></span><span class="nm"></span>`;
    $('.chip', l).style.background = c.css;
    $('.nm', l).textContent = name(c);
    const input = $('input', l); input.checked = i === look.colour;
    input.addEventListener('change', () => { look.colour = i; renderLook(); });
    return l;
  }));
}
function renderLook() {
  $('#lenOut').textContent = lenName(); $('#waveOut').textContent = waveName();
  $('#len').setAttribute('aria-valuetext', lenName()); $('#wave').setAttribute('aria-valuetext', waveName());
  $('#sendLook').href = wa(t('msgHi') + t('msgLook') + [lenName(), waveName(), name(COLOURS[look.colour])].join(', ') + t('msgWhen'));
  kick();
}
$('#len').addEventListener('input', e => { look.len = +e.target.value; renderLook(); });
$('#wave').addEventListener('input', e => { look.wave = +e.target.value; renderLook(); });

/* ---------- prices ---------- */
function renderMenu() {
  $('#menu').replaceChildren(...SERVICES.map(g => {
    const f = document.createElement('fieldset');
    const lg = document.createElement('legend'); lg.textContent = name(g); f.append(lg);
    g.items.forEach(([en, te, price], i) => {
      const id = g.id + i, l = document.createElement('label');
      l.innerHTML = '<input type="checkbox"><span class="tick" aria-hidden="true"></span><span class="nm"></span><span class="pr"></span>';
      $('.nm', l).textContent = lang === 'te' ? te : en; $('.pr', l).textContent = inr(price);
      const c = $('input', l); c.checked = picked.has(id);
      c.addEventListener('change', () => { c.checked ? picked.add(id) : picked.delete(id); renderVisit(); });
      f.append(l);
    });
    return f;
  }));
}
function renderVisit() {
  const items = SERVICES.flatMap(g => g.items.map((it, i) => [g.id + i, ...it])).filter(x => picked.has(x[0]));
  const nm = x => (lang === 'te' ? x[2] : x[1]);
  $('#visitEmpty').hidden = items.length > 0; $('#visitBody').hidden = !items.length;
  $('#visitList').replaceChildren(...items.map(x => {
    const li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('span');
    a.textContent = nm(x); b.textContent = inr(x[3]); li.append(a, b); return li;
  }));
  const mins = items.reduce((s, x) => s + x[4], 0), h = Math.floor(mins / 60), m = mins % 60;
  $('#visitTotal').textContent = inr(items.reduce((s, x) => s + x[3], 0));
  $('#visitTime').textContent = [h && `${h} ${t('hr')}`, m && `${m} ${t('min')}`].filter(Boolean).join(' ');
  $('#visitSend').href = wa(t('msgHi') + t('msgList') + items.map(nm).join(', ') + t('msgWhen'));
}
$('#visitClear').addEventListener('click', () => { picked.clear(); renderMenu(); renderVisit(); $('#menu input').focus(); });

/* ---------- reviews ---------- */
function renderMentions() {
  $('#mentions').replaceChildren(...SALON.mentions.map(([en, te, n]) => {
    const li = document.createElement('li'); li.style.setProperty('--n', n);
    const a = document.createElement('span'), b = document.createElement('span');
    a.className = 'word'; a.textContent = lang === 'te' ? te : en; b.className = 'cnt'; b.textContent = `${n} ${t('menUnit')}`;
    li.append(a, b); return li;
  }));
}
function garland() {
  const svg = $('#garland'), NS = 'http://www.w3.org/2000/svg';
  const { five, four, three } = SALON.reviews, kinds = [...Array(five).fill('f5'), ...Array(four).fill('f4'), ...Array(three).fill('f3')];
  const small = innerWidth < 720, W = small ? 390 : 1200;
  const rows = small ? 7 : 3, H = small ? 610 : 400;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.replaceChildren();
  const paths = Array.from({ length: rows }, (_, i) => {
    const y = small ? 24 + i * 76 : 24 + i * 26, dip = small ? 78 : 150 + i * 150, x = small ? 18 : 24 + i * 14;
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', `M${x} ${y} Q${W / 2} ${y + dip} ${W - x} ${y}`); p.setAttribute('class', 'thread');
    svg.append(p); return p;
  });
  const lens = paths.map(p => p.getTotalLength()), all = lens.reduce((a, b) => a + b), step = all / kinds.length;
  let r = 0, before = 0;
  kinds.forEach((k, i) => {
    const d = (i + .5) * step;
    while (d > before + lens[r] && r < rows - 1) { before += lens[r]; r++; }
    const pt = paths[r].getPointAtLength(d - before), u = document.createElementNS(NS, 'use');
    u.setAttribute('href', '#' + k);
    u.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)}) rotate(${(i * 47) % 72}) scale(${small ? .82 : 1.12})`);
    svg.append(u);
  });
}

/* ---------- open now, in Hyderabad time ---------- */
function renderOpen() {
  const h = +new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Kolkata' }).format(new Date());
  const open = h >= SALON.opens && h < SALON.closes;
  const e = $('#openNow'); e.textContent = t(open ? 'openNow' : 'closedNow'); e.classList.toggle('is-open', open);
}
setInterval(renderOpen, 60000);

/* ---------- the live hair ---------- */
const studio = $('#studio'), stage = $('#stage'), canvas = $('#hair'), figs = $$('.fig');
const phone = () => innerWidth < 860;
const hair = createHair(canvas, { count: innerWidth < 860 ? 4600 : 9000 });
if (!hair) root.classList.add('no-gl');
const cur = { len: look.len, wave: 0, blow: 1, base: [...COLOURS[0].base], hi: [...COLOURS[0].hi], push: 0 };
const mouse = { x: -9999, y: -9999, on: 0 };
let geo = {}, visible = false, raf = 0, last = 0, clock = 0;

function layout() {
  const w = stage.clientWidth, h = stage.clientHeight, p = phone();
  const dpr = Math.min(devicePixelRatio || 1, p ? 2 : 1.6);
  // on phones the figure takes exactly the space the words leave free
  const free = h - $('.copy', studio).offsetHeight - 52;
  stage.style.setProperty('--cut', p ? free + 'px' : 'none');
  const scale = p ? clamp((free - 24) / 1120, .2, w / 860) : Math.min(h / 1190, w / 1250);
  geo = { scale, dpr, ox: w * (p ? .5 : .72) - 500 * scale, oy: (p ? 20 : (h - 1120 * scale) * .5) - 90 * scale };
  canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  figs.forEach(f => { f.style.transform = `translate(${geo.ox}px,${geo.oy}px) scale(${scale})`; });
  kick();
}

function frame(now) {
  raf = 0;
  const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
  const still = reduced.matches;
  clock += still ? 0 : dt;
  const f = still ? 1 : 1 - Math.exp(-dt * 7), slow = still ? 1 : 1 - Math.exp(-dt * 2.4);
  const c = COLOURS[look.colour];
  // the hair swings as the scene arrives and falls into place once it is centred
  const inView = clamp(1.35 - Math.abs(studio.getBoundingClientRect().top) / innerHeight * 1.5);
  cur.blow = lerp(cur.blow, 1 - ease(inView), slow);
  cur.len = lerp(cur.len, look.len, f); cur.wave = lerp(cur.wave, look.wave, f);
  cur.push = lerp(cur.push, mouse.on, f);
  for (let i = 0; i < 3; i++) { cur.base[i] = lerp(cur.base[i], c.base[i], f); cur.hi[i] = lerp(cur.hi[i], c.hi[i], f); }
  root.style.setProperty('--scalp', `rgb(${cur.base.map(x => Math.round(x * 205)).join()})`);
  hair?.draw({
    ...cur, time: clock, scale: geo.scale * geo.dpr, ox: geo.ox * geo.dpr, oy: geo.oy * geo.dpr,
    mx: (mouse.x - geo.ox) / geo.scale, my: (mouse.y - geo.oy) / geo.scale,
    width: Math.max(.95, (phone() ? 1.9 : 1.55) * geo.scale * geo.dpr),
  });
  if (visible && !document.hidden && !still) kick();
}
function kick() { if (!raf) raf = requestAnimationFrame(frame); }
new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { last = 0; kick(); } }).observe(studio);
addEventListener('scroll', () => { if (visible) kick(); }, { passive: true });
document.addEventListener('visibilitychange', kick);
reduced.addEventListener('change', kick);
if (matchMedia('(hover: hover)').matches) {
  studio.addEventListener('pointermove', e => { const b = stage.getBoundingClientRect(); mouse.x = e.clientX - b.left; mouse.y = e.clientY - b.top; mouse.on = 1; });
  studio.addEventListener('pointerleave', () => { mouse.on = 0; });
}
let lastW = 0;
addEventListener('resize', () => { layout(); if (innerWidth !== lastW) { lastW = innerWidth; garland(); } });

applyLang(); garland(); lastW = innerWidth;
document.fonts?.ready.then(layout);
