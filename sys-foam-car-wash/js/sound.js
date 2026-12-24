/* Sound for the film. Nothing plays until the visitor asks for it.
   Loops carry .3 s of themselves on both ends, so the joins are never heard. Lengths come from the sound files. */
const LOOPS = { idle: 4.46383, jet: 6, foam: 6, vacuum: 6.1 }, SHOTS = ['start', 'rev', 'lights', 'whoosh', 'lift'];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export function createSound(base = 'sound/') {
  const raw = {}, buf = {}, gain = {}, src = {}, last = {}; let ctx, master, dry, room, tone, on = false, resting = false, p0 = 0, rpm = 0, still = 0, quietTill = 0, ready;
  const fetchAll = () => { for (const n of [...Object.keys(LOOPS), ...SHOTS]) raw[n] ??= fetch(`${base}${n}.mp3`).then(r => { if (!r.ok) throw new Error(n); return r.arrayBuffer(); }); return Promise.all(Object.values(raw)); };
  const to = (param, v, s = .12) => param.setTargetAtTime(v, ctx.currentTime, s);
  function build() {
    ctx = new (window.AudioContext || window.webkitAudioContext)(); master = ctx.createGain(); master.gain.value = 0;
    const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 5; const out = ctx.createGain(); out.gain.value = 1.4; master.connect(lim).connect(out).connect(ctx.destination);
    dry = ctx.createGain(); dry.connect(master);
    // the garage: a short, dark echo worked out here
    const n = ctx.sampleRate * 1.5 | 0, ir = ctx.createBuffer(2, n, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { const k = i / n; y += (Math.random() * 2 - 1 - y) * (.55 - .4 * k); d[i] = y * Math.pow(1 - k, 3.2); } }
    const conv = ctx.createConvolver(); conv.buffer = ir; room = ctx.createGain(); room.gain.value = 0; dry.connect(room); room.connect(conv).connect(master);
    tone = ctx.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 2500; tone.connect(dry);
  }
  async function load() {
    build(); await ctx.resume(); await fetchAll();
    await Promise.all(Object.entries(raw).map(async ([n, r]) => { buf[n] = await ctx.decodeAudioData((await r).slice(0)); }));
    for (const [n, len] of Object.entries(LOOPS)) { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf[n]; s.loop = true; s.loopStart = .15; s.loopEnd = .15 + len; g.gain.value = 0; s.connect(g).connect(n === 'idle' ? tone : dry); s.start(0, .15); gain[n] = g; src[n] = s; }
  }
  function shot(n, vol = 1, rate = 1, gap = 1.2) { const now = ctx.currentTime; if (now - (last[n] ?? -9) < gap) return false; last[n] = now; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf[n]; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g).connect(dry); s.start(); return true; }
  return {
    prefetch: () => fetchAll().catch(() => {}),
    get on() { return on; },
    async set(v) { if (v) { ready ??= load().catch(e => { ready = null; ctx?.close(); ctx = null; throw e; }); await ready; await ctx.resume(); } on = v; if (ctx) { to(master.gain, on && !resting ? .9 : 0, .08); } },
    ignite() { if (!on) return; quietTill = ctx.currentTime + 2.3; shot('start', 1, 1, 2); },
    rev() { return on && shot('rev', 1, .96 + Math.random() * .1, .7); },
    rest(v) { if (resting === v || !ctx) { resting = v; return; } resting = v; to(master.gain, on && !v ? .9 : 0, v ? .25 : .1); if (!v && on) ctx.resume(); else setTimeout(() => { if (resting) ctx.suspend(); }, 1200); },
    /* called for every film frame: p is the place in the film, spray 0..1 is the visitor's own water jet */
    update(p, dt, spray, engine) {
      if (!on || !gain.idle) { p0 = p; return; }
      const dp = p - p0, now = ctx.currentTime, small = Math.abs(dp) < .08, over = x => p0 < x && p >= x, cut = x => (p0 < x) !== (p < x);
      if (small) { if (cut(.4025) || cut(.6925)) shot('whoosh', .8, .9 + Math.random() * .2, .5); if (over(.409)) shot('lift', .9, 1, 2.5); if (over(.808)) shot('lights', 1, 1, 2); }
      p0 = p; rpm += (clamp(Math.abs(dp) / Math.max(dt, .008) * 5) - rpm) * (1 - Math.exp(-dt * 3.5));
      still = rpm > .03 || spray > .05 || now - (last.rev ?? -9) < 3 || now < quietTill ? 0 : still + dt; const calm = 1 - .5 * step(4, 9, still); // a waiting engine drops back so it never tires the ear
      const yard = p < .4025, inside = p >= .6925 && p < .8025, cabin = yard ? step(.23, .28, p) : 0, revving = now - (last.rev ?? -9) < 2.6;
      const idle = !engine || now < quietTill ? 0 : (yard ? .75 - .3 * cabin : p > .83 ? .7 : 0) * (revving ? .45 : 1) * calm;
      to(gain.idle.gain, idle, now < quietTill ? .02 : .3); to(src.idle.playbackRate, 1 + rpm * .55, .1); to(tone.frequency, (900 + rpm * 3200) * (1 - .62 * cabin), .15);
      to(gain.foam.gain, p > .4025 && p < .56 ? step(.405, .425, p) * (1 - step(.525, .55, p)) * .85 : 0);
      to(gain.jet.gain, Math.max(p > .54 && p < .6925 ? step(.55, .566, p) * (1 - step(.675, .69, p)) * .85 : 0, spray * .6), .07);
      to(gain.vacuum.gain, inside ? step(.7, .712, p) * (1 - step(.772, .79, p)) * .7 : 0);
      to(room.gain, yard ? .06 : inside ? .1 : .5, .2);
    },
  };
}
