import { Zari } from './zari.js';
import { mango } from './patterns.js';
import { buildShape, buildWork } from './blouse.js';
import { SHOP, SILKS, COST, T, pricesConfirmed } from './content.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, reduced = matchMedia('(prefers-reduced-motion: reduce)');
const phone = () => innerWidth < 860;
let lang = 'en';
try { lang = localStorage.getItem('sb-lang') === 'te' ? 'te' : 'en'; } catch {}
const t = k => T[lang][k], inr = n => '₹' + n.toLocaleString('en-IN');
const wa = m => `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(m)}`;
const pick = { neck: 'pot', sleeves: 'elbow', work: 'heavy', silk: 'green' };

/* ---------- words ---------- */
function words() {
  root.lang = lang;
  $$('[data-t]').forEach(e => { const v = e.dataset.t.split('.').reduce((o, k) => o[k], T[lang]); e.textContent = v; });
  $$('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  $$('[data-wa]').forEach(a => { a.href = wa(t('msgHi') + t('msgAsk')); });
  $$('.sample').forEach(e => { e.hidden = pricesConfirmed; });
  $('#items').replaceChildren(...t('items').map(([a, b]) => { const d = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = a; dd.textContent = b; d.append(dt, dd); return d; }));
  options(); summary(); openNow(); layoutHero();
}
$$('.lang button').forEach(b => b.addEventListener('click', () => { lang = b.dataset.lang; try { localStorage.setItem('sb-lang', lang); } catch {} words(); }));

/* ---------- designer controls ---------- */
function options() {
  const group = (id, key, list) => $(id).replaceChildren(...list.map(([v, label, css]) => {
    const l = document.createElement('label'), i = document.createElement('input'), s = document.createElement('span');
    i.type = 'radio'; i.name = key; i.value = v; i.checked = pick[key] === v; s.textContent = label;
    if (css) { const c = document.createElement('i'); c.style.background = css; l.append(i, c, s); } else l.append(i, s);
    i.addEventListener('change', () => { pick[key] = v; summary(); key === 'silk' ? wake(bl) : restitch(); });
    return l;
  }));
  group('#o-neck', 'neck', Object.entries(t('necks'))); group('#o-sleeves', 'sleeves', Object.entries(t('sleeve')));
  group('#o-work', 'work', Object.entries(t('works'))); group('#o-silk', 'silk', SILKS.map(s => [s.id, s[lang], s.css]));
}
function summary() {
  const silk = SILKS.find(s => s.id === pick.silk), n = t('necks')[pick.neck], s = t('sleeve')[pick.sleeves], w = t('works')[pick.work];
  const rows = [['eStitch', COST.stitching], ['eNeck', COST.neck[pick.neck]], ['eSleeve', COST.sleeves[pick.sleeves]], ['eWork', COST.work[pick.work]]].filter(r => r[1]);
  $('#cost').replaceChildren(...[...rows, ['total', rows.reduce((a, r) => a + r[1], 0)]].map(([k, v]) => { const d = document.createElement('div'), a = document.createElement('dt'), b = document.createElement('dd'); a.textContent = t(k); b.textContent = inr(v); d.append(a, b); return d; }));
  $('#send').href = wa(`${t('msgHi')}${t('msgDesign')}${silk[lang]}, ${t('neck')}: ${n}, ${t('sleeves')}: ${s}, ${t('work')}: ${w}${t('msgEnd')}`);
  $('#blouse').setAttribute('aria-label', t('alt')(silk[lang], n, s, w));
}

/* ---------- open now, India time ---------- */
function openNow() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Kolkata' }).formatToParts(new Date()).map(x => [x.type, x.value]));
  const m = +p.hour * 60 + +p.minute, a = SHOP.open[0] * 60 + SHOP.open[1], b = SHOP.close[0] * 60 + SHOP.close[1], sun = p.weekday === 'Sun';
  const open = !sun && m >= a && m < b;
  const next = sun ? 'tomorrow' : m < a ? 'today' : p.weekday === 'Sat' ? 'monday' : 'tomorrow';
  $('#open').textContent = open ? t('openNow') : `${t('closedNow')}. ${t('opens')[next]}.`;
}
setInterval(openNow, 60000);

/* ---------- the two live scenes ---------- */
const make = (sel, draw) => {
  const c = $(sel), s = { c, prog: 0, time: 0, on: false, raf: 0, last: 0, mx: 0, my: 0, hover: 0, draw };
  try { s.z = new Zari(c); } catch (e) { root.classList.add('no-gl'); console.warn(e.message); return s; }
  s.z.onrestore = () => wake(s);
  new IntersectionObserver(([e]) => { s.on = e.isIntersecting; s.last = 0; wake(s); }).observe(c);
  if (matchMedia('(hover: hover)').matches) {
    const host = c.closest('section');
    host.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); s.tx = (e.clientX - r.left) / r.width; s.ty = (e.clientY - r.top) / r.height; });
    host.addEventListener('pointerleave', () => { s.tx = null; });
  }
  return s;
};
function wake(s) { if (s.z && !s.raf) s.raf = requestAnimationFrame(n => tick(s, n)); }
function tick(s, now) {
  s.raf = 0;
  const dt = Math.min(.05, (now - s.last) / 1000 || .016), still = reduced.matches; s.last = now;
  if (still) s.prog = 1; else { s.time += dt; s.prog = Math.min(1, s.prog + dt / s.secs); }
  // light follows the pointer, or drifts slowly by itself
  const gx = s.tx ?? .32 + Math.sin(s.time * .32) * .3, gy = s.ty ?? -.05 + Math.cos(s.time * .23) * .16, f = still ? 1 : 1 - Math.exp(-dt * 3.5);
  s.lx = (s.lx ?? gx) + (gx - (s.lx ?? gx)) * f; s.ly = (s.ly ?? gy) + (gy - (s.ly ?? gy)) * f;
  s.draw(s, f);
  if (s.on && !document.hidden && !still) wake(s);
}
document.addEventListener('visibilitychange', () => [hero, bl].forEach(wake));
reduced.addEventListener('change', () => [hero, bl].forEach(wake));
const size = s => { const r = s.c.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, phone() ? 2 : 1.5); s.dpr = d; s.w = r.width; s.h = r.height; const W = Math.round(r.width * d), H = Math.round(r.height * d); if (s.c.width !== W || s.c.height !== H) { s.c.width = W; s.c.height = H; } };

const hero = make('#silk', s => {
  const d = s.dpr, L = Math.max(s.h, 620) * d;
  s.z.draw({ scale: s.g.k * d, ox: s.g.x * d, oy: s.g.y * d, silk: SILKS[0].rgb, prog: ease(s.prog), light: [s.lx * s.w * d, s.ly * s.h * d, L * .74], time: s.time, dpr: d, needle: 74 });
});
const ease = p => 1 - Math.pow(1 - p, 1.35);
hero.secs = 9;
function layoutHero() {
  if (!hero.z) return;
  size(hero);
  const copy = $('#hero .copy').offsetHeight, { w, h } = hero;
  if (phone()) { const free = h - copy - 40, k = Math.min((free - 78) / 740, w / 900); hero.g = { k, x: w * .47, y: 78 + 385 * k }; }
  else { const k = Math.min(h / 880, w * .56 / 900); hero.g = { k, x: w * .5 + 330 * k + (w * .5 - 850 * k) * .4, y: h * .52 }; }
  wake(hero);
}
hero.z?.embroider(mango());

const bl = make('#blouse', (s, f) => {
  const d = s.dpr, wide = { cap: 700, elbow: 850, long: 985 }[pick.sleeves];
  s.wide = (s.wide ?? wide) + (wide - (s.wide ?? wide)) * f;
  const k = Math.min(s.w / s.wide, s.h / 760), to = SILKS.find(x => x.id === pick.silk).rgb;
  s.silk = (s.silk ?? to).map((v, i) => v + (to[i] - v) * f);
  s.z.draw({ scale: k * d, ox: (s.w / 2 - 500 * k) * d, oy: (s.h / 2 - 432 * k) * d, silk: s.silk, prog: s.prog, light: [(.1 + s.lx * .7) * s.w * d, (s.ly * .6 - .12) * s.h * d, 640 * k * d], time: s.time, dpr: d, needle: 58 });
});
bl.secs = 2.6;
function restitch() { if (!bl.z) return; bl.z.shape(...buildShape(pick)); bl.z.embroider(buildWork(pick)); bl.prog = 0; wake(bl); }
addEventListener('resize', () => { layoutHero(); if (bl.z) { size(bl); wake(bl); } });

words(); if (bl.z) size(bl); restitch();
document.fonts?.ready.then(layoutHero);
