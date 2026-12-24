/* The two places in the film: the dusty yard outside, and the black studio with
   the LED ceiling and checker floor. All built in code. */
import * as THREE from 'three';
const canvasTex = (w, h, paint, repeat) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); } return t;
};
let seed = 5; export const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

/* light maps with real brightness range, so the paint gets strong highlights */
export function envMap(renderer, fn) {
  const W = 512, H = 256, d = new Float32Array(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const ph = (x + .5) / W * Math.PI * 2 - Math.PI, th = (.5 - (y + .5) / H) * Math.PI;
    const c = fn(Math.cos(th) * Math.sin(ph), Math.sin(th), Math.cos(th) * Math.cos(ph)); d.set([c[0], c[1], c[2], 1], ((H - 1 - y) * W + x) * 4);
  }
  const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat, THREE.FloatType); t.mapping = THREE.EquirectangularReflectionMapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  const p = new THREE.PMREMGenerator(renderer), r = p.fromEquirectangular(t).texture; p.dispose(); t.dispose(); return r;
}
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), sat = x => Math.min(1, Math.max(0, x));
const SUN = [-.425, .135, -.895];
export const yardLight = (x, y, z, sun = true) => { // dusk through dust: a low sun, a warm band, a cool sky above
  const s = x * SUN[0] + y * SUN[1] + z * SUN[2], near = Math.pow(sat(s * .5 + .5), 3);
  let c = y > 0 ? mix(mix([.50, .34, .24], [1.7, .85, .38], near), mix([.10, .13, .20], [.30, .23, .22], near), sat(Math.pow(y * 1.5, .7))) : mix([.24, .145, .08], [.07, .042, .025], sat(-y * 2.5));
  if (sun && s > .985) c = mix(c, [60, 38, 19], sat((s - .985) * 110)); return c;
};
export const studioLight = (x, y, z) => {
  if (y > .04) { // ceiling: glowing hexagon lines seen from the car
    const k = 2.4 / y, px = x * k, pz = z * k; if (Math.abs(px) < 3.6 && Math.abs(pz) < 5.2) { const e = hexEdge(px / 1.15, pz / 1.15); if (e < .11) return [8.5, 8.9, 9.6]; }
  }
  if (y < -.05) return [.05, .05, .055];
  const side = Math.abs(x) > .8 && y > -.02 && y < .16 ? 1.7 : 0; return [.03 + side, .032 + side, .04 + side * 1.06];
};
function hexEdge(x, y) { // distance to the nearest hexagon edge
  const s = [1, 1.7320508], m = (a, b) => ((a % b) + b) % b;
  const a = [m(x, 1) - .5, m(y, s[1]) - s[1] / 2], b = [m(x - .5, 1) - .5, m(y - s[1] / 2, s[1]) - s[1] / 2];
  const g = a[0] * a[0] + a[1] * a[1] < b[0] * b[0] + b[1] * b[1] ? a : b, X = Math.abs(g[0]), Y = Math.abs(g[1]);
  return .5 - Math.max(X, X * .5 + Y * .8660254);
}

export function buildYard() {
  const g = new THREE.Group();
  const soil = canvasTex(1024, 1024, (x, w, h) => {
    x.fillStyle = '#6a4d33'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 60000; i++) { const v = rnd(); x.fillStyle = `rgba(${v > .5 ? '168,128,88' : '44,30,19'},${.05 + rnd() * .16})`; const r = rnd() < .997 ? rnd() * 1.7 : rnd() * 6; x.beginPath(); x.ellipse(rnd() * w, rnd() * h, r * 1.4, r, rnd() * 3, 0, 7); x.fill(); }
    for (const X of [350, 660]) for (let k = 0; k < 900; k++) { x.fillStyle = `rgba(58,39,23,${rnd() * .22})`; x.fillRect(X + rnd() * 60 - 30, rnd() * h, 3 + rnd() * 13, 2 + rnd() * 4); }
  }, [9, 14]);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 90), new THREE.MeshStandardMaterial({ map: soil, bumpMap: soil, bumpScale: 1.3, roughness: 1 })); ground.rotation.x = -Math.PI / 2; g.add(ground);
  // the shed front
  const ribs = canvasTex(64, 8, (x, w, h) => { const l = x.createLinearGradient(0, 0, w, 0); [[0, '#8f8166'], [.18, '#d9c9a8'], [.42, '#c9b897'], [.55, '#8b7c62'], [.7, '#b9a888'], [1, '#8f8166']].forEach(s => l.addColorStop(...s)); x.fillStyle = l; x.fillRect(0, 0, w, h); }, [1, 1]);
  const wall = (w, h, x, y) => { const t = ribs.clone(); t.repeat.set(w * 3.2, 1); t.needsUpdate = true; const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .12), new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 3, roughness: .75, metalness: .15 })); m.position.set(x, y, 0); shed.add(m); };
  const shed = new THREE.Group(); wall(5, 4.4, -5.6, 2.2); wall(6.6, 1.3, .2, 3.75); wall(6, 1.5, 6.4, 3.65); wall(.5, 4.4, 3.6, 2.2); wall(.5, 4.4, 9.5, 2.2);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(18.4, .14, 1.6), new THREE.MeshStandardMaterial({ color: 0x4c463d, roughness: .9 })); roof.position.set(.6, 4.5, .5); roof.rotation.x = .1; shed.add(roof);
  const dark = new THREE.Mesh(new THREE.PlaneGeometry(18, 4.4), new THREE.MeshBasicMaterial({ color: 0x0d0a08 })); dark.position.set(.6, 2.2, -1.6); shed.add(dark);
  const tube = new THREE.MeshBasicMaterial({ color: 0xfff6e2 }); for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(1.1, .05, .05), tube); m.position.set(4.6 + i * 1.3, 2.7, -.9); shed.add(m); }
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.9), new THREE.MeshPhysicalMaterial({ color: 0x1a2024, roughness: .08, metalness: .2, transparent: true, opacity: .62 })); glass.position.set(6.55, 1.45, .02); shed.add(glass);
  const board = (w, h, x, y, paint) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .1), [0, 0, 0, 0, 1, 0].map(f => f ? new THREE.MeshStandardMaterial({ map: canvasTex(1024, Math.round(1024 * h / w), paint), roughness: .55 }) : new THREE.MeshStandardMaterial({ color: 0x1b1412 }))); m.position.set(x, y, .13); shed.add(m); };
  board(4.9, 1.15, 6.5, 3.72, (x, w, h) => { x.fillStyle = '#17110f'; x.fillRect(0, 0, w, h); x.textAlign = 'center'; x.fillStyle = '#e02a2a'; x.font = '600 128px Teko'; x.fillText('MANIKANTA', w / 2, h * .52); x.fillStyle = '#f1ece4'; x.font = '600 84px Teko'; x.fillText('CAR CARE DETAILING STUDIO', w / 2, h * .86); });
  board(3.7, 2.5, -5.4, 2.65, (x, w, h) => { const l = x.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#16215e'); l.addColorStop(1, '#070b22'); x.fillStyle = l; x.fillRect(0, 0, w, h); x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = '600 200px Teko'; x.fillText('MANIKANTA', w / 2, h * .36); x.fillStyle = '#e02a2a'; x.fillRect(w * .2, h * .44, w * .6, h * .12); x.fillStyle = '#fff'; x.font = '500 72px Teko'; x.fillText('MULTI BRAND SERVICE CENTRE', w / 2, h * .53); x.font = '500 64px Teko'; x.fillText('Wash   Detailing   Coating   Service', w / 2, h * .76); });
  shed.position.set(-8.6, 0, -1.2); shed.rotation.y = Math.PI / 2; g.add(shed);
  // apartment blocks far behind, softened by the dust
  const win = canvasTex(128, 256, (x, w, h) => { x.fillStyle = '#3a2f2a'; x.fillRect(0, 0, w, h); for (let j = 0; j < 12; j++) for (let i = 0; i < 5; i++) { x.fillStyle = rnd() > .72 ? '#ffd28a' : '#231c19'; x.fillRect(10 + i * 23, 10 + j * 20, 13, 11); } });
  [[-34, -58, 9, 19], [-22, -66, 8, 25], [-8, -72, 11, 17], [6, -64, 8, 22], [17, -70, 10, 27], [30, -60, 9, 18], [41, -52, 10, 23], [-46, -44, 9, 21]].forEach(([x, z, w, h]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 8), new THREE.MeshBasicMaterial({ map: win })); m.position.set(x, h / 2, z); g.add(m); });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(80, 48, 24), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, map: canvasTex(512, 256, (x, w, h) => {
    const im = x.createImageData(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const ph = i / w * Math.PI * 2, th = j / h * Math.PI, c = yardLight(-Math.cos(ph) * Math.sin(th), Math.max(.002, Math.cos(th)), Math.sin(ph) * Math.sin(th), false), k = (j * w + i) * 4; for (let q = 0; q < 3; q++) im.data[k + q] = 255 * Math.pow(Math.min(1, c[q] * .8), 1 / 2.2) + (rnd() - .5) * 2; im.data[k + 3] = 255; } x.putImageData(im, 0, 0); }) })); g.add(sky);
  return g;
}

export function buildStudio() {
  const g = new THREE.Group(), led = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const check = canvasTex(512, 512, (x, w) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#d9dbdd' : '#0d0e10'; x.fillRect(i * w / 4, j * w / 4, w / 4, w / 4); } x.strokeStyle = 'rgba(60,62,66,.7)'; x.lineWidth = 2; for (let i = 0; i <= 4; i++) { x.strokeRect(i * w / 4, -5, .1, w + 10); x.strokeRect(-5, i * w / 4, w + 10, .1); } }, [3.4, 5]);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 12), new THREE.MeshStandardMaterial({ map: check, roughness: .22, metalness: 0, transparent: true, opacity: .74 })); floor.rotation.x = -Math.PI / 2; floor.renderOrder = 1; g.add(floor);
  const under = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ color: 0x050506 })); under.rotation.x = -Math.PI / 2; under.position.y = -2.6; g.add(under);
  const ribs = canvasTex(64, 8, (x, w, h) => { const l = x.createLinearGradient(0, 0, w, 0); [[0, '#0a0b0d'], [.2, '#2b2d32'], [.5, '#1a1b1f'], [.6, '#08090a'], [1, '#0a0b0d']].forEach(s => l.addColorStop(...s)); x.fillStyle = l; x.fillRect(0, 0, w, h); }, [30, 1]);
  const wallM = new THREE.MeshStandardMaterial({ map: ribs, bumpMap: ribs, bumpScale: 4, roughness: .5, metalness: .4 });
  const wall = (w, x, z, r) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 3.4), wallM); m.position.set(x, 1.7, z); m.rotation.y = r; g.add(m); };
  wall(8.2, 0, -6, 0); wall(12, -4.1, 0, Math.PI / 2); wall(12, 4.1, 0, -Math.PI / 2); wall(8.2, 0, 6, Math.PI);
  const top = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 12), new THREE.MeshStandardMaterial({ color: 0x08090a, roughness: .9 })); top.rotation.x = Math.PI / 2; top.position.y = 3.4; g.add(top);
  // hexagon LED ceiling
  const R = .66, seen = new Set(), segs = [];
  for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) { const cx = (i + (j & 1) * .5) * R * 1.732, cz = j * R * 1.5; for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6, b = a + Math.PI / 3, p = [cx + R * Math.cos(a), cz + R * Math.sin(a)], q = [cx + R * Math.cos(b), cz + R * Math.sin(b)], mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2, key = mx.toFixed(2) + mz.toFixed(2); if (seen.has(key) || Math.abs(mx) > 3.7 || Math.abs(mz) > 5.4) continue; seen.add(key); segs.push([mx, mz, Math.atan2(q[1] - p[1], q[0] - p[0])]); } }
  const hex = new THREE.InstancedMesh(new THREE.BoxGeometry(R * .97, .03, .045), led, segs.length), M = new THREE.Object3D();
  segs.forEach(([x, z, a], i) => { M.position.set(x, 3.36, z); M.rotation.set(0, -a, 0); M.updateMatrix(); hex.setMatrixAt(i, M.matrix); }); g.add(hex);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.1), new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, map: canvasTex(1024, 256, (x, w, h) => { x.textAlign = 'center'; x.shadowColor = '#ff2020'; x.shadowBlur = 34; x.fillStyle = '#ff5a4d'; x.font = '600 190px Teko'; x.fillText('MANIKANTA', w / 2, h * .62); x.fillText('MANIKANTA', w / 2, h * .62); x.shadowColor = '#fff'; x.shadowBlur = 12; x.fillStyle = '#fff'; x.font = '500 58px Teko'; x.fillText('CAR CARE DETAILING STUDIO', w / 2, h * .9); }) })); sign.position.set(0, 2.25, -5.95); g.add(sign);
  g.userData = { led, sign: sign.material, floor: floor.material, wallM };
  return g;
}

/* ---- soft particles, moved entirely on the graphics card ---- */
export function particles(count, { size, color, path, blending = THREE.NormalBlending, soft = 1, stretch = 0 }) {
  const g = new THREE.BufferGeometry(), a = new Float32Array(count * 4); for (let i = 0; i < a.length; i++) a[i] = rnd();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3)); g.setAttribute('s', new THREE.BufferAttribute(a, 4));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending, uniforms: { t: { value: 0 }, k: { value: 0 }, v: { value: new THREE.Vector4() }, px: { value: 900 }, c: { value: new THREE.Color(color) } },
    vertexShader: `attribute vec4 s; uniform float t,px,k; uniform vec4 v; varying float vA; varying float vR;
      void main(){ vec3 p; float a=1., z=1.; ${path}
        vec4 q=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*q; vA=a*k*smoothstep(.12,.7,-q.z); vR=s.w*6.28; gl_PointSize=min(px*${size.toFixed(3)}*z/max(.2,-q.z),px*.9); }`,
    fragmentShader: `uniform vec3 c; varying float vA; varying float vR;
      void main(){ vec2 q=gl_PointCoord-.5; ${stretch ? `q.x*=${stretch.toFixed(1)};` : ''} float d=length(q)*2.; ${size > .3 ? 'float an=atan(q.y,q.x)+vR; d+=sin(an*3.)*.09+sin(an*5.+vR)*.06;' : ''} float a=pow(max(0.,1.-d),${soft.toFixed(1)})*vA; if(a<.003) discard; gl_FragColor=vec4(c,a);
#include <colorspace_fragment>
      }` });
  const o = new THREE.Points(g, m); o.frustumCulled = false; return o;
}
