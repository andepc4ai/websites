/* The blouse, seen from the back. Paths are in a 1000 x 900 space. */
import { bezier, border, tie, butti, PEACH, ROSE, RUBY } from './patterns.js';
import { STONE } from './zari.js';
export const SIZE = [1000, 900];
const W = 700, H = 630, S = W / 1000;

/* back neck shapes: from the left shoulder to the right shoulder */
const mirror = half => [...half, ...half.slice(0, -1).reverse().map(([x, y]) => [1000 - x, y])];
export const NECKS = {
  round:   mirror([[388, 112], [392, 210], [430, 292], [500, 292]]),
  deep:    mirror([[384, 112], [386, 300], [398, 520], [500, 520]]),
  pot:     mirror([[408, 111], [428, 160], [452, 190], [440, 226], [424, 262], [384, 300], [384, 386], [384, 468], [436, 508], [500, 508]]),
  keyhole: mirror([[330, 124], [380, 158], [440, 168], [500, 168]]),
};
const DROP = [[500, 262], [478, 284], [398, 350], [398, 432], [398, 500], [446, 528], [500, 528], [554, 528], [602, 500], [602, 432], [602, 350], [522, 284], [500, 262]];
export const TIED = { deep: [386, 614, 178], pot: [446, 554, 188] };

const SLEEVE = { // outer top, outer cuff, inner cuff, armpit
  cap:   [[196, 268], [262, 326]],
  elbow: [[104, 436], [214, 486]],
  long:  [[34, 700], [122, 726]],
};
const body = p => { // half outline, drawn twice
  p.moveTo(500, 60); p.lineTo(400, 100); p.bezierCurveTo(350, 120, 318, 132, 288, 154);
  p.bezierCurveTo(306, 230, 300, 300, 292, 352); p.bezierCurveTo(300, 460, 322, 560, 330, 742);
  p.bezierCurveTo(400, 762, 450, 766, 500, 766); p.closePath();
};
const sleeve = (p, k) => {
  const [o, i] = SLEEVE[k];
  p.moveTo(300, 146); p.bezierCurveTo(250, 160, 232 - (k === 'cap' ? 0 : 20), 200, o[0], o[1]);
  p.lineTo(i[0], i[1]); p.bezierCurveTo(i[0] + 30, i[1] - 70, 286, 384, 300, 352); p.bezierCurveTo(318, 290, 318, 210, 300, 146); p.closePath();
};

export function buildShape({ neck, sleeves }) {
  const layer = paint => {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true });
    x.scale(S, S); x.fillStyle = x.strokeStyle = '#fff'; paint(x); return x.getImageData(0, 0, W, H).data;
  };
  const both = (x, f) => { for (const m of [0, 1]) { x.save(); if (m) { x.translate(1000, 0); x.scale(-1, 1); } f(); x.restore(); } };
  const trace = (x, pts) => { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); };
  const neckPath = bezier(NECKS[neck], 40), drop = bezier(DROP, 30);
  const cutNeck = x => {
    x.globalCompositeOperation = 'destination-out';
    trace(x, [[neckPath[0][0], 0], ...neckPath, [neckPath.at(-1)[0], 0]]); x.fill();
    if (neck === 'keyhole') { trace(x, drop); x.fill(); }
    x.globalCompositeOperation = 'source-over';
  };
  const back = layer(x => { both(x, () => { x.beginPath(); body(x); x.fill(); x.beginPath(); sleeve(x, sleeves); x.fill(); }); cutNeck(x); });
  const inner = layer(x => { // the front of the blouse shows through the back neck
    both(x, () => { x.beginPath(); body(x); x.fill(); });
    x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.moveTo(380, 0); x.lineTo(384, 118); x.bezierCurveTo(400, 230, 450, 262, 500, 262); x.bezierCurveTo(550, 262, 600, 230, 616, 118); x.lineTo(620, 0); x.fill();
  });
  const zari = layer(x => both(x, () => {
    const [o, i] = SLEEVE[sleeves]; x.lineWidth = 30; x.beginPath(); x.moveTo(o[0] - 20, o[1] - 9); x.lineTo(i[0] + (sleeves === 'cap' ? 8 : 30), i[1] + (sleeves === 'cap' ? 4 : 14)); x.stroke();
    x.lineWidth = 26; x.beginPath(); x.moveTo(300, 736); x.bezierCurveTo(400, 756, 450, 758, 500, 758); x.stroke();
  }));
  const seams = layer(x => both(x, () => {
    x.lineWidth = 5; x.beginPath(); x.moveTo(300, 146); x.bezierCurveTo(318, 210, 318, 290, 298, 356); x.stroke();
    x.lineWidth = 4; x.beginPath(); x.moveTo(398, 752); x.quadraticCurveTo(388, 640, 392, 560); x.stroke();
  }));
  // soft height: blurred outline, minus seams
  const blur = (src, r, n) => {
    let a = Float32Array.from({ length: W * H }, (_, i) => src[i * 4 + 3] / 255), b = new Float32Array(W * H);
    for (let k = 0; k < n; k++) for (const [len, lines, step, jump] of [[W, H, 1, W], [H, W, W, 1]]) {
      for (let l = 0; l < lines; l++) { let s = 0; const o = l * jump;
        for (let i = -r; i <= r; i++) s += a[o + Math.max(0, Math.min(len - 1, i)) * step];
        for (let i = 0; i < len; i++) { b[o + i * step] = s / (2 * r + 1); s += a[o + Math.min(len - 1, i + r + 1) * step] - a[o + Math.max(0, i - r) * step]; } }
      [a, b] = [b, a];
    }
    return a;
  };
  const wide = blur(back, 16, 3), tight = blur(back, 3, 2), line = blur(seams, 2, 2), out = new Float32Array(W * H * 4);
  for (let i = 0; i < W * H; i++) { out[i * 4] = back[i * 4 + 3] / 255; out[i * 4 + 1] = inner[i * 4 + 3] / 255; out[i * 4 + 2] = zari[i * 4 + 3] / 255; out[i * 4 + 3] = wide[i] * .72 + tight[i] * .28 - line[i] * .16; }
  return [out, W, H, SIZE];
}

export function buildWork({ neck, sleeves, work }) {
  const out = [], path = bezier(NECKS[neck], 40), drop = bezier(DROP, 30);
  // sew one half from the centre outwards, then mirror it, so both sides match
  const twin = (full, ...rest) => {
    const half = full.slice(0, (full.length + 1) / 2).reverse(), a = border(half, heavy_, .92, -1, ...rest);
    return a.flatMap(s => [s, { ...s, x: 1000 - s.x, a: Math.PI - s.a }]);
  };
  const heavy_ = work === 'heavy';
  if (work !== 'plain') {
    const heavy = work === 'heavy', k = .92;
    out.push(...twin(path, (x, y) => x > 312 && x < 688 && !(neck === 'keyhole' && Math.abs(x - 500) < 24)));
    if (neck === 'keyhole') out.push(...twin(drop, (x, y) => y > 262), { x: 500, y: 241, a: 0, t: STONE, l: 0, w: 11, c: RUBY });
    const [o, i] = SLEEVE[sleeves], up = Math.atan2(i[1] - o[1], i[0] - o[0]) - 1.5708, off = 21;
    const L = [o[0] + Math.cos(up) * off + 6, o[1] + Math.sin(up) * off + 2], R = [i[0] + Math.cos(up) * off - 2, i[1] + Math.sin(up) * off - 2];
    out.push(...border([L, R], heavy && sleeves !== 'long', k * .9, -1).flatMap(s => [s, { ...s, x: 1000 - s.x, a: Math.PI - s.a }]));
    if (heavy) {
      const spots = [[340, 640], [430, 610], [430, 690], [340, 545], [340, 440]].filter(([, y]) => neck !== 'pot' || y > 600).filter(([x, y]) => neck !== 'deep' || y > 600);
      for (const [x, y] of spots) if (!(y < 660 && x === 430 && neck !== 'round')) out.push(...butti(x, y, 13, .62, PEACH), ...butti(1000 - x, y, 13, .62, PEACH));
      out.push(...butti(500, 690, 13, .62, ROSE));
      if (neck === 'round') for (const [x, y] of [[500, 420], [420, 470], [580, 470], [500, 540], [360, 400], [640, 400]]) out.push(...butti(x, y, 13, .62, PEACH));
    }
  }
  if (TIED[neck]) out.push(...tie(...TIED[neck]));
  return out;
}
