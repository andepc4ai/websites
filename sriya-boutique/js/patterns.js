/* Maggam patterns, built stitch by stitch in the order a worker would sew them. */
import { COIL, THREAD, PEARL, SEQUIN, STONE, GOLD, IVORY } from './zari.js';

export const RUBY = [.78, .03, .16], EMERALD = [.02, .50, .28], ROSE = [.90, .22, .42], LEAF = [.20, .58, .30], PEACH = [.98, .60, .42];
const st = (x, y, a, t, l, w, c) => ({ x, y, a, t, l, w, c });

/* ---- paths ---- */
export function bezier(pts, n = 40) { // [p0, c1, c2, p1, c1, c2, p2 ...]
  const out = [];
  for (let i = 0; i + 3 < pts.length; i += 3) for (let k = i ? 1 : 0; k <= n; k++) {
    const t = k / n, u = 1 - t;
    out.push([0, 1].map(j => u * u * u * pts[i][j] + 3 * u * u * t * pts[i + 1][j] + 3 * u * t * t * pts[i + 2][j] + t * t * t * pts[i + 3][j]));
  }
  return out;
}
export function walk(path, step, off = 0) { // evenly spaced points with direction
  const out = []; let left = step / 2;
  for (let i = 1; i < path.length; i++) {
    const [ax, ay] = path[i - 1], [bx, by] = path[i], d = Math.hypot(bx - ax, by - ay) || 1e-6, a = Math.atan2(by - ay, bx - ax);
    while (left <= d) { out.push({ x: ax + (bx - ax) * left / d - Math.sin(a) * off, y: ay + (by - ay) * left / d + Math.cos(a) * off, a }); left += step; }
    left -= d;
  }
  return out;
}
const offset = (path, o) => path.map((p, i) => {
  const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)], t = Math.atan2(b[1] - a[1], b[0] - a[0]);
  return [p[0] - Math.sin(t) * o, p[1] + Math.cos(t) * o];
});

/* ---- pieces ---- */
export const coil = (path, k = 1, c = GOLD) => walk(path, 11 * k).map(p => st(p.x, p.y, p.a, COIL, 4.2 * k, 2.3 * k, c));
export const pearls = (path, k = 1, gap = 9.5) => walk(path, gap * k).map(p => st(p.x, p.y, p.a, PEARL, 0, 3.7 * k, IVORY));
export function leaf(x, y, a, len, wid, c, k = 1, edge = true) { // satin stitch from the centre rib outwards
  const out = [], n = Math.round(len / (3.1 * k)), co = Math.cos(a), si = Math.sin(a);
  const P = (u, v) => [x + co * u - si * v, y + si * u + co * v];
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) {
    const t = (i + .5) / n, h = wid * Math.pow(Math.sin(Math.PI * Math.pow(t, .82)), .8);
    if (h < 1.5 * k) continue;
    const [cx, cy] = P(t * len + h * .3, s * h * .5), sh = .82 + .3 * t;
    out.push(st(cx, cy, a + s * .95, THREAD, Math.max(.5, h * .52 - 1), 1.9 * k, c.map(v => Math.min(1, v * sh))));
  }
  if (edge) for (const s of [-1, 1]) {
    const line = Array.from({ length: 13 }, (_, i) => { const t = i / 12; return P(t * len * 1.03 - 1, s * (wid * Math.pow(Math.sin(Math.PI * Math.pow(t, .82)), .8) + 2.4 * k)); });
    out.push(...walk(line, 8.4 * k).map(p => st(p.x, p.y, p.a, COIL, 3.1 * k, 1.75 * k, GOLD)));
  }
  return out;
}
export function flower(x, y, r, c = ROSE, k = 1, n = 8, turn = 0, stone = RUBY) {
  const out = [];
  for (let i = 0; i < n; i++) { const a = turn + i / n * 6.2832; out.push(...leaf(x + Math.cos(a) * r * .3, y + Math.sin(a) * r * .3, a, r * .7, r * .235, c, k)); }
  out.push(st(x, y, .4, STONE, 0, r * .235, stone));
  const m = Math.round(6.2832 * r * .32 / (7 * k));
  for (let i = 0; i < m; i++) { const a = i / m * 6.2832; out.push(st(x + Math.cos(a) * r * .32, y + Math.sin(a) * r * .32, a, PEARL, 0, 2.9 * k, IVORY)); }
  return out;
}
export function butti(x, y, r, k = 1, c = ROSE) { // small scattered motif
  const out = [];
  for (let i = 0; i < 5; i++) { const a = -1.5708 + i / 5 * 6.2832; out.push(...leaf(x + Math.cos(a) * r * .28, y + Math.sin(a) * r * .28, a, r * .72, r * .25, c, k, false), st(x + Math.cos(a) * r * 1.16, y + Math.sin(a) * r * 1.16, a, PEARL, 0, 2.3 * k, IVORY)); }
  out.push(st(x, y, 0, STONE, 0, r * .3, EMERALD));
  return out;
}
const sequin = (x, y, w) => st(x, y, 0, SEQUIN, 0, w, GOLD);

/* ---- the opening piece: a mango butta with a trailing vine ---- */
export function mango() {
  const out = [];
  const edge = bezier([[96, -330], [62, -306], [44, -262], [82, -206], [196, -110], [250, 0], [214, 128], [172, 268], [10, 318], [-98, 246], [-222, 160], [-214, -30], [-128, -118], [-44, -200], [-70, -330], [96, -330]], 46);
  const ring = o => offset(edge, o);
  out.push(...coil(ring(0), 1.25), ...pearls(ring(12), 1.15), ...coil(ring(24).filter(p => p[1] > -262), 1.1));
  // vine inside
  const stem = bezier([[40, -196], [-10, -120], [40, -70], [18, 4]], 30);
  out.push(...coil(stem, 1));
  out.push(...leaf(16, -128, 2.5, 52, 15, LEAF), ...leaf(26, -92, .5, 56, 16, LEAF), ...leaf(28, -160, -.35 + .6, 34, 10, LEAF));
  out.push(...flower(12, 92, 118, ROSE, 1.12, 8, .39));
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832; out.push(st(12 + Math.cos(a) * 112, 92 + Math.sin(a) * 112, a, STONE, 0, 8.5, i % 2 ? EMERALD : RUBY)); }
  walk(ring(39), 23).forEach(p => p.y > -190 && out.push(sequin(p.x, p.y, 4.8)));
  // leaves standing around the outside
  walk(ring(-9), 35).forEach((p, i, all) => {
    if (i < 3 || i > all.length - 2) return; // leave the curled tip clean
    const a = p.a - 1.5708;
    out.push(...leaf(p.x, p.y, a, 30, 9.5, i % 2 ? PEACH : ROSE, .92), st(p.x + Math.cos(a) * 39, p.y + Math.sin(a) * 39, a, PEARL, 0, 4.2, IVORY));
  });
  // vine trailing away from the tip
  const vine = bezier([[96, -330], [170, -390], [290, -372], [330, -280], [372, -186], [300, -96], [352, 10], [398, 104], [330, 214], [372, 330]], 40);
  out.push(...coil(vine, 1.15));
  walk(vine, 58).forEach((p, i) => { const s = i % 2 ? 1 : -1, a = p.a + s * .95; out.push(...leaf(p.x + Math.cos(a) * 5, p.y + Math.sin(a) * 5, a, 46, 13, i % 3 ? LEAF : PEACH)); if (i % 2) out.push(sequin(p.x - Math.cos(a) * 17, p.y - Math.sin(a) * 17, 5)); });
  out.push(...flower(352, 8, 50, PEACH, .95, 6, .2, EMERALD), ...flower(300, -338, 40, ROSE, .85, 6), ...flower(372, 330, 46, ROSE, .9, 6, .3));
  [[-250, -250], [-330, 40], [-190, 350], [190, 372], [-120, -390], [520, -170], [505, 190], [-370, 270]].forEach(([x, y]) => out.push(...butti(x, y, 24, .9, PEACH)));
  return out;
}

/* ---- blouse trims ---- */
export function border(path, heavy, k = 1, side = 1, keep = () => true) { // side: which way the pattern grows
  const out = [...coil(offset(path, 5 * side * k), k), ...pearls(offset(path, 13 * side * k), k * .95), ...coil(offset(path, 21 * side * k), k * .9)];
  const step = (heavy ? 40 : 30) * k;
  const seen = [];
  walk(path, step, 26 * side * k).forEach((p, i) => {
    const a = p.a + 1.5708 * side, reach = (heavy ? 58 : 20) * k, tip = [p.x + Math.cos(a) * reach, p.y + Math.sin(a) * reach];
    if (!keep(...tip) || seen.some(q => Math.hypot(q[0] - tip[0], q[1] - tip[1]) < step * .72)) return; // no crowding on inside curves
    seen.push(tip);
    if (!heavy) { out.push(...leaf(p.x, p.y, a, 17 * k, 5.4 * k, i % 2 ? PEACH : ROSE, .8 * k, false), st(p.x + Math.cos(a) * 21 * k, p.y + Math.sin(a) * 21 * k, 0, PEARL, 0, 2.5 * k, IVORY)); return; }
    const X = p.x + Math.cos(a) * 15 * k, Y = p.y + Math.sin(a) * 15 * k;
    for (const d of [-1.05, 0, 1.05]) out.push(...leaf(X + Math.cos(a + d) * 6 * k, Y + Math.sin(a + d) * 6 * k, a + d, (d ? 21 : 33) * k, (d ? 6.4 : 8.4) * k, d ? LEAF : (i % 2 ? PEACH : ROSE), .85 * k));
    out.push(st(X, Y, 0, STONE, 0, 7.4 * k, i % 2 ? EMERALD : RUBY), st(X + Math.cos(a) * 46 * k, Y + Math.sin(a) * 46 * k, 0, PEARL, 0, 3.1 * k, IVORY));
  });
  return out;
}
export function tie(x1, x2, y) { // the dori and its two tassels
  const out = [], mid = (x1 + x2) / 2;
  const cord = p => walk(p, 7).map(q => st(q.x, q.y, q.a + .5, THREAD, 2.6, 2.6, GOLD));
  out.push(...cord(bezier([[x1, y], [x1 + (mid - x1) * .4, y + 22], [mid - 20, y + 26], [mid, y + 24]], 20)), ...cord(bezier([[x2, y], [x2 - (x2 - mid) * .4, y + 22], [mid + 20, y + 26], [mid, y + 24]], 20)));
  for (const s of [-1, 1]) {
    const L = s < 0 ? 128 : 104, ex = mid + s * 27;
    out.push(...cord(bezier([[mid, y + 24], [mid + s * 12, y + 60], [ex + s * 5, y + 80], [ex, y + 24 + L]], 20)));
    const ty = y + 30 + L;
    out.push(st(ex, ty, 0, PEARL, 0, 7, IVORY), st(ex, ty + 14, 0, STONE, 0, 9, RUBY));
    for (let i = -3; i <= 3; i++) { out.push(st(ex + i * 4.2, ty + 36 - Math.abs(i), 1.5708 - i * .09, COIL, 12, 1.9, GOLD), st(ex + i * 5.3, ty + 53 - Math.abs(i) * 1.4, 0, PEARL, 0, 2.7, IVORY)); }
  }
  out.push(st(mid, y + 25, 0, THREAD, 4, 5.4, GOLD));
  return out;
}
