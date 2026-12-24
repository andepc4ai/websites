import { SHOP, PHOTOS, SERVICES, SIZES, T, pricesConfirmed } from './content.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)'), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
let lang = 'en'; try { lang = localStorage.getItem('mk-lang') === 'te' ? 'te' : 'en'; } catch {}
const t = k => T[lang][k], inr = n => '₹' + n.toLocaleString('en-IN'), at = lang_ => (lang_ === 'te' ? 1 : 0);
let size = 0; const picked = new Set(['foam', 'vacuum']);

/* ---------- words ---------- */
function words() {
  root.lang = lang;
  $$('[data-t]').forEach(e => { e.textContent = t(e.dataset.t); });
  $$('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  $$('[data-wa]').forEach(a => { a.href = `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(t('msg'))}`; });
  $$('.sample').forEach(e => { e.hidden = pricesConfirmed; });
  sizes(); list(); openNow();
}
$$('.lang button').forEach(b => b.addEventListener('click', () => { lang = b.dataset.lang; try { localStorage.setItem('mk-lang', lang); } catch {} words(); }));

/* ---------- prices ---------- */
function sizes() {
  $('#sizes').replaceChildren(...SIZES.map(([id, en, te], i) => { const l = document.createElement('label'), n = document.createElement('input'), s = document.createElement('span'); n.type = 'radio'; n.name = 'size'; n.checked = i === size; s.textContent = lang === 'te' ? te : en; n.onchange = () => { size = i; list(); }; l.append(n, s); return l; }));
}
const span = m => m >= 1440 ? `${m / 1440} ${t('day')}` : [Math.floor(m / 60) && `${Math.floor(m / 60)} ${t('hr')}`, m % 60 && `${m % 60} ${t('min')}`].filter(Boolean).join(' ');
function list() {
  $('#work').replaceChildren(...SERVICES.filter(s => s.price[size] !== null).map(s => {
    const l = document.createElement('label'); l.innerHTML = '<input type="checkbox"><i class="box"></i><span class="nm"><b></b><small></small></span><span class="pr"></span>';
    $('b', l).textContent = lang === 'te' ? s.te : s.en; $('small', l).textContent = s.d[at(lang)]; $('.pr', l).textContent = s.ask ? t('ask') : inr(s.price[size]);
    const c = $('input', l); c.checked = picked.has(s.id); c.onchange = () => { c.checked ? picked.add(s.id) : picked.delete(s.id); sum(); }; return l;
  })); sum();
}
function sum() {
  const on = SERVICES.filter(s => picked.has(s.id) && s.price[size] !== null), n = on.reduce((a, s) => a + s.price[size], 0), m = on.reduce((a, s) => a + s.min, 0);
  $('#sum').hidden = !on.length; $('#sumNone').hidden = !!on.length; $('#sumPrice').textContent = n ? inr(n) : t('ask'); $('#sumTime').textContent = m ? `${t('time')} ${span(m)}` : '';
  $('#bookThis').href = `app.html#book=${SIZES[size][0]}:${on.map(s => s.id).join('+')}`;
}

/* ---------- open now ---------- */
function openNow() { const h = +new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Kolkata' }).format(new Date()), o = h >= SHOP.opens && h < SHOP.closes; $('#open').textContent = t(o ? 'open' : 'shut'); $('#open').classList.toggle('on', o); }
setInterval(openNow, 60000);

/* ---------- photos, when the shop sends them ---------- */
if (PHOTOS.length) { $('#gallery').hidden = false; $('#shots').replaceChildren(...PHOTOS.map(p => { const i = new Image(); i.src = p.src; i.alt = p.alt; i.loading = 'lazy'; return i; })); }

/* ---------- the live app inside the phone ---------- */
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { $('#phone iframe').src = 'app.html?demo=customer'; o.disconnect(); } }, { rootMargin: '600px' }).observe($('#phone'));

/* ---------- the film ---------- */
const film = $('#film'), canvas = $('#car'), caps = $$('.cap').map(e => ({ e, a: +e.dataset.a, b: +e.dataset.b })), range = $('#compare');
let place = 0, target = 0, start = 0, F = null, on = true, raf = 0, mx = 0, my = 0, sx = 0, sy = 0, last = 0, touched = false, slow = 0, q = 1;
const read = () => { const r = film.getBoundingClientRect(); target = clamp(-r.top / Math.max(1, r.height - innerHeight)); };
function captions(p) { for (const c of caps) { const v = p >= c.a && p <= c.b; if (c.v !== v) { c.v = v; c.e.classList.toggle('on', v); c.e.inert = !v; } } root.classList.toggle('late', p > .97); }
range.addEventListener('input', () => { touched = true; wake(); });
function frame(now) {
  raf = 0; const gap = (now - last) / 1000 || .016, dt = Math.min(.1, gap); last = now; read();
  place = still.matches ? target : place + (target - place) * (1 - Math.exp(-dt * 7)); if (Math.abs(target - place) < .0002) place = target;
  captions(place); $('#bar').style.transform = `scaleX(${place})`;
  if (F) {
    if (!start) start = now; const s = (now - start) / 1000; sx += (mx - sx) * .05; sy += (my - sy) * .05;
    F.draw(place, still.matches ? 3 : s, still.matches ? 1 : clamp(s / 3.4), touched && place > .84 ? 1 - range.value / 100 : null, still.matches ? [0, 0] : [sx, sy]);
    // if a phone struggles, lower the sharpness instead of dropping frames (a gap over .25 s means the browser is resting the page)
    if (s > 4 && gap < .25 && document.hasFocus()) { slow = slow * .95 + dt * .05; if (slow > .034 && q > .5) { q -= .17; F.setQuality(q); slow = .016; } }
  }
  if (on && !document.hidden && (!still.matches || place !== target)) wake();
}
function wake() { if (!raf) raf = requestAnimationFrame(frame); }
new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) wake(); }).observe(film);
addEventListener('scroll', () => { if (on) wake(); }, { passive: true }); document.addEventListener('visibilitychange', wake);
let w0 = innerWidth; addEventListener('resize', () => { if (innerWidth !== w0 || innerWidth > 860) { w0 = innerWidth; F?.resize(); } wake(); });
if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = 1 - e.clientY / innerHeight * 2; });
words(); wake();
(async () => {
  try {
    if (!document.createElement('canvas').getContext('webgl2')) throw new Error('no WebGL2');
    const { createFilm } = await import('./film.js');
    F = await createFilm(canvas, { mobile: innerWidth < 860, onload: k => { $('#pct').textContent = Math.round(clamp(k) * 100) + '%'; } });
    q = F.quality; F.draw(target, 0, still.matches ? 1 : 0); root.classList.add('ready'); wake();
  } catch (e) { console.warn('3D film not available:', e.message); root.classList.add('flat', 'ready'); }
})();
const h=document.querySelector("header"),c=document.querySelector(".concept");const f=()=>h.classList.toggle("stuck",scrollY>c.offsetHeight);addEventListener("scroll",f,{passive:true});f();
