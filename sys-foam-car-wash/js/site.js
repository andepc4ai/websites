import { createSound } from './sound.js';
import { SHOP, PHOTOS, SERVICES, SIZES, T, pricesConfirmed } from './content.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)'), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
let lang = 'en'; try { lang = localStorage.getItem('sys-lang') === 'te' ? 'te' : 'en'; } catch {}
const t = k => T[lang][k], inr = n => '₹' + n.toLocaleString('en-IN'), at = lang_ => (lang_ === 'te' ? 1 : 0);
let size = 0; const picked = new Set(['foam', 'vacuum']);

/* ---------- words ---------- */
function words() {
  root.lang = lang;
  $$('[data-t]').forEach(e => { e.textContent = t(e.dataset.t); });
  $$('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  $$('[data-wa]').forEach(a => { a.href = `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(t('msg'))}`; });
  $$('.sample').forEach(e => { e.hidden = pricesConfirmed; });
  sizes(); list(); openNow(); controls();
}
$$('.lang button').forEach(b => b.addEventListener('click', () => { lang = b.dataset.lang; try { localStorage.setItem('sys-lang', lang); } catch {} words(); }));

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
  let moving = false;
  if (F) {
    moving = hands(now, dt);
    if (!start) start = now; const s = (now - start) / 1000; sx += (mx - sx) * .05; sy += (my - sy) * .05;
    F.draw(place, still.matches ? 3 : s, still.matches ? 1 : clamp(s / 3.4), touched && place > .84 && range.value < 100 ? range.value / 100 : null, still.matches ? [0, 0] : [sx, sy]);
    // if a phone struggles, lower the sharpness instead of dropping frames (a gap over .25 s means the browser is resting the page)
    if (s > 4 && gap < .25 && document.hasFocus()) { slow = slow * .95 + dt * .05; if (slow > .034 && q > .5) { q -= .17; F.setQuality(q); slow = .016; } }
  }
  if (on && !document.hidden && (!still.matches || place !== target || moving)) wake();
}
function wake() { if (!raf) raf = requestAnimationFrame(frame); }
new IntersectionObserver(([e]) => { on = e.isIntersecting; sound.rest(!on); if (on) wake(); }).observe(film);
addEventListener('scroll', () => { if (on) wake(); }, { passive: true }); document.addEventListener('visibilitychange', () => { sound.rest(document.hidden || !on); wake(); });
let w0 = innerWidth; addEventListener('resize', () => { if (innerWidth !== w0 || innerWidth > 860) { w0 = innerWidth; F?.resize(); } wake(); });
if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = 1 - e.clientY / innerHeight * 2; });

/* ---------- sound, washing by hand, turning the car ---------- */
const stage = $('.stage'), cur = $('#cur'), snd = $('#snd'), engineBtn = $('#engine'), sound = createSound(), hover = matchMedia('(hover:hover) and (pointer:fine)').matches;
let want = true, starting = false; try { want = localStorage.getItem('sys-sound') !== 'off'; } catch {}
let engine = false, kick = 0, rumble = 0, spray = 0, turn = 0, spin = 0, held = false, fresh = 0, washedOnce = false, turnedOnce = false, revved = false, px = 0, py = 0;
function controls() { snd.hidden = false; snd.setAttribute('aria-pressed', want); snd.classList.toggle('playing', sound.on); $('span', snd).textContent = t(want ? 'sndOn' : 'sndOff'); engineBtn.textContent = t(engine ? 'rev' : 'start'); }
async function setSound(v) { want = v; try { localStorage.setItem('sys-sound', v ? 'on' : 'off'); } catch {} controls(); try { await sound.set(v); } catch (e) { console.warn('Sound not available:', e.message); } controls(); wake(); }
async function startEngine() {
  if (starting) return;
  if (!engine) { starting = true; engineBtn.disabled = true; await setSound(true); engineBtn.disabled = false; sound.ignite(); navigator.vibrate?.([50, 60, 50, 60, 320]); setTimeout(() => { engine = true; starting = false; kick = 1; controls(); wake(); }, sound.on ? 720 : 0); }
  else { if (!sound.on) await setSound(true); sound.rev(); kick = .8; navigator.vibrate?.(220); }
  wake();
}
engineBtn.addEventListener('click', startEngine);
const soundOn = () => { if (!engine && place < .2) startEngine(); else { engine = true; setSound(true); } };
snd.addEventListener('click', () => sound.on ? setSound(false) : soundOn());
// Sound is on by default, but browsers keep a page silent until the visitor's first tap, click or key. So it starts there.
const FIRST = ['pointerup', 'click', 'keydown'], first = e => {
  if (sound.on || !want) return FIRST.forEach(k => removeEventListener(k, first, true));
  if (!F || starting || navigator.userActivation?.isActive === false || e.target.closest?.('#engine,#snd,a')) return;
  FIRST.forEach(k => removeEventListener(k, first, true)); soundOn();
};
FIRST.forEach(k => addEventListener(k, first, true));
function trySound() { if (!want) return; try { const c = new (window.AudioContext || window.webkitAudioContext)(), ok = c.state === 'running'; c.close(); if (ok) soundOn(); } catch {} } // some browsers allow it straight away
const mode = () => place < .235 || (place > .425 && place < .685) ? 'wash' : place > .85 ? 'turn' : '';
const point = e => { const r = canvas.getBoundingClientRect(); px = (e.clientX - r.left) / r.width * 2 - 1; py = 1 - (e.clientY - r.top) / r.height * 2; cur.style.transform = `translate(${e.clientX - r.left}px,${e.clientY - r.top}px)`; };
let lx = 0;
stage.addEventListener('pointermove', e => {
  const busy = e.target.closest('a,button,label'); stage.classList.toggle('aim', hover && e.pointerType === 'mouse' && !busy && !!F); if (busy && !held) return; point(e);
  if (held && mode() === 'turn') { const d = (e.clientX - lx) / Math.max(420, innerWidth) * 5.2; turn += d; spin = d * 60; turnedOnce = true; } lx = e.clientX;
  if (e.pointerType === 'mouse' || held) fresh = performance.now(); wake();
});
stage.addEventListener('pointerdown', e => { if (e.target.closest('a,button,label')) return; held = true; lx = e.clientX; spin = 0; point(e); fresh = performance.now(); cur.classList.add('held'); wake(); });
const drop = () => { held = false; cur.classList.remove('held'); F?.lift(); }; addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
stage.addEventListener('pointerleave', () => { stage.classList.remove('aim'); if (!held) fresh = 0; });
function hands(now, dt) { // called for every frame, before drawing
  const m = mode(), want = m === 'wash' && (now - fresh < 160 || (held && now - fresh < 4000)); let wet = false;
  if (want) wet = F.wash(px, py, innerWidth < 860 ? .21 : .17); if (wet && !washedOnce) washedOnce = true;
  spray += ((wet ? 1 : 0) - spray) * (1 - Math.exp(-dt * (wet ? 22 : 7))); if (spray < .004) spray = 0;
  if (!held) { turn += spin * dt; spin *= Math.exp(-dt * 2.6); if (Math.abs(spin) < .002) spin = 0; } if (place < .8) turn = spin = 0;
  if (place > .845 && !revved && engine) { revved = true; if (sound.rev()) kick = .7; } if (place < .8) revved = false;
  kick *= Math.exp(-dt * 2.4); if (kick < .004) kick = 0; rumble += ((engine && !still.matches ? 1 : 0) - rumble) * (1 - Math.exp(-dt * 6));
  Object.assign(F.live, { engine: rumble, kick: still.matches ? 0 : kick, turn, spray });
  if (cur.dataset.m !== m) cur.dataset.m = m; cur.classList.toggle('wet', spray > .3); const label = m === 'wash' && !washedOnce ? t('curWash') : m === 'turn' && !turnedOnce ? t('curTurn') : ''; if (cur.firstChild.textContent !== label) cur.firstChild.textContent = label;
  sound.update(place, dt, spray, engine); return spray || spin || held || kick;
}
words(); wake();
(async () => {
  try {
    if (!document.createElement('canvas').getContext('webgl2')) throw new Error('no WebGL2');
    const { createFilm } = await import('./film.js');
    F = await createFilm(canvas, { mobile: innerWidth < 860, onload: k => { $('#pct').textContent = Math.round(clamp(k) * 100) + '%'; } });
    q = F.quality; F.draw(target, 0, still.matches ? 1 : 0); root.classList.add('ready'); wake(); if (!navigator.connection?.saveData) setTimeout(sound.prefetch, 1200); setTimeout(trySound, 3600);
  } catch (e) { console.warn('3D film not available:', e.message); root.classList.add('flat', 'ready'); }
})();
const h=document.querySelector("header"),c=document.querySelector(".concept");const f=()=>h.classList.toggle("stuck",scrollY>c.offsetHeight);addEventListener("scroll",f,{passive:true});f();
