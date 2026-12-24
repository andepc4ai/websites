/* The two places in the film: the street outside at night, and the blue wash shed
   with its lift, roof beams and tube lights. All built in code. */
import * as THREE from 'three';
const canvasTex = (w, h, paint, repeat) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); } return t;
};
let seed = 5; export const reseed = s => { seed = s; }; export const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

/* light maps with real brightness range, so the paint gets strong highlights */
export function envMap(pmrem, fn) {
  const W = 512, H = 256, d = new Float32Array(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const ph = (x + .5) / W * Math.PI * 2 - Math.PI, th = (.5 - (y + .5) / H) * Math.PI;
    const c = fn(Math.cos(th) * Math.sin(ph), Math.sin(th), Math.cos(th) * Math.cos(ph)); d.set([c[0], c[1], c[2], 1], ((H - 1 - y) * W + x) * 4);
  }
  const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat, THREE.FloatType); t.mapping = THREE.EquirectangularReflectionMapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  const r = pmrem.fromEquirectangular(t).texture; t.dispose(); return r;
}
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), sat = x => Math.min(1, Math.max(0, x));
const LAMP = [-.36, .40, -.843];
export const yardLight = (x, y, z, lamp = true) => { // night: a street lamp, the lit shed on the left, city glow along the horizon
  const s = x * LAMP[0] + y * LAMP[1] + z * LAMP[2], glow = Math.exp(-Math.abs(y) * 7);
  let c = y > 0 ? mix([.030, .045, .10], [.012, .018, .048], sat(y * 1.6)) : mix([.06, .055, .055], [.02, .02, .024], sat(-y * 3));
  c = [c[0] + .15 * glow, c[1] + .085 * glow, c[2] + .06 * glow];
  if (lamp) { if (x < -.55 && y > -.02 && y < .42) { const k = sat((-x - .55) * 5) * sat((.42 - y) * 9); c = mix(c, [1.5, 1.85, 2.3], k); } if (x > .5 && y > .55 && y < .8) c = [.5, .55, .7]; if (s > .988) c = mix(c, [24, 17, 10], sat((s - .988) * 130)); } return c;
};
export const studioLight = (x, y, z) => { // the shed: rows of tube lights, blue walls, night outside the open front
  if (y > .05) { const k = 3.6 / y, px = x * k, pz = z * k; if (Math.abs(px) < 5.6 && Math.abs(pz) < 7.4) { const r = Math.abs((((pz + 1.2) % 2.4) + 2.4) % 2.4 - 1.2), q = Math.abs((((px + 1.4) % 2.8) + 2.8) % 2.8 - 1.4); if (r < .10 && q < 1.1) return [11, 11.8, 12.6]; return [.16, .17, .18]; } }
  if (y < -.05) return [.05, .052, .058];
  return z > .82 ? [.03, .04, .07] : [.05, .15, .32];
};
const tin = (stops, n) => canvasTex(64, 256, (x, w, h) => { const l = x.createLinearGradient(0, 0, w, 0); stops.forEach(s => l.addColorStop(...s)); x.fillStyle = l; x.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(${rnd() > .5 ? '120,62,30' : '10,24,48'},${.05 + rnd() * .16})`; x.fillRect(rnd() * w, h * (rnd() > .5 ? .72 + rnd() * .28 : rnd()), 3 + rnd() * 16, 3 + rnd() * 26); } }, [n, 1]);
const BLUE = [[0, '#23527c'], [.18, '#6aa9d6'], [.42, '#4f92c4'], [.55, '#225079'], [.7, '#3f80b2'], [1, '#23527c']];
const nameBoard = (x, w, h) => { x.fillStyle = '#f7fbff'; x.fillRect(0, 0, w, h); x.fillStyle = '#0b4fb8'; x.fillRect(0, h * .69, w, h * .31); x.textAlign = 'center'; x.fillStyle = '#0b4fb8'; x.font = `900 ${h * .52}px Rubik`; x.fillText('SYS', w * .19, h * .55); x.fillStyle = '#101828'; x.font = `800 ${h * .36}px Rubik`; x.fillText('FOAM CAR WASH', w * .64, h * .49, w * .62); x.fillStyle = '#ffce2e'; x.font = `700 ${h * .19}px Rubik`; x.fillText('Lift wash   Foam wash   Interior', w / 2, h * .92, w * .92); };

export function buildYard() {
  const g = new THREE.Group();
  const road = canvasTex(1024, 1024, (x, w, h) => {
    x.fillStyle = '#34343a'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 60000; i++) { const v = rnd(); x.fillStyle = `rgba(${v > .5 ? '150,146,140' : '10,10,14'},${.04 + rnd() * .15})`; const r = rnd() * 1.6; x.beginPath(); x.ellipse(rnd() * w, rnd() * h, r * 1.3, r, rnd() * 3, 0, 7); x.fill(); }
    for (let i = 0; i < 26; i++) { const X = rnd() * w, Y = rnd() * h, R = 40 + rnd() * 130, l = x.createRadialGradient(X, Y, 0, X, Y, R); l.addColorStop(0, 'rgba(96,84,74,.22)'); l.addColorStop(1, 'rgba(96,84,74,0)'); x.fillStyle = l; x.fillRect(X - R, Y - R, R * 2, R * 2); }
  }, [9, 14]);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 90), new THREE.MeshStandardMaterial({ map: road, bumpMap: road, bumpScale: 1.1, roughness: .8, color: 0x5a6378 })); ground.rotation.x = -Math.PI / 2; g.add(ground);
  // the blue shed, lit from inside
  const shed = new THREE.Group(), skinT = tin(BLUE, 1), wall = (w, h, x, y) => { const t = skinT.clone(); t.repeat.set(w * 3.2, 1); t.needsUpdate = true; const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .12), new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 3, roughness: .6, metalness: .2, emissive: 0x0c2d55, emissiveIntensity: .55 })); m.position.set(x, y, 0); shed.add(m); };
  wall(4.6, 4.6, -5.9, 2.3); wall(13.6, 1.35, 3.1, 3.95); wall(.5, 4.6, 9.8, 2.3);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(18.8, .12, 2), new THREE.MeshStandardMaterial({ color: 0x5d6670, roughness: .8 })); roof.position.set(.8, 4.72, .6); roof.rotation.x = .1; shed.add(roof);
  const inside = new THREE.Mesh(new THREE.PlaneGeometry(13.2, 3.3), new THREE.MeshBasicMaterial({ map: canvasTex(1024, 256, (x, w, h) => { const l = x.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#d9ecff'); l.addColorStop(.12, '#7fb4e6'); l.addColorStop(.6, '#2f6fae'); l.addColorStop(1, '#2a3038'); x.fillStyle = l; x.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 14) { x.fillStyle = 'rgba(6,28,62,.28)'; x.fillRect(i, 0, 5, h * .8); } }) })); inside.position.set(3, 1.65, -1.4); shed.add(inside);
  const tube = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }); for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(1.35, .07, .07), tube); m.position.set(-2.4 + i * 2.1, 3.05, -.7); shed.add(m); }
  const board = new THREE.Mesh(new THREE.BoxGeometry(6.6, 1.3, .1), [0, 0, 0, 0, 1, 0].map(f => f ? new THREE.MeshBasicMaterial({ map: canvasTex(2048, 404, nameBoard), color: 0xd8dde6 }) : new THREE.MeshStandardMaterial({ color: 0x1b2430 }))); board.position.set(6.2, 3.98, .14); shed.add(board);
  shed.position.set(-8.8, 0, -1.2); shed.rotation.y = Math.PI / 2; g.add(shed);
  // the street lamp
  const pole = new THREE.MeshStandardMaterial({ color: 0x6d747c, roughness: .6, metalness: .5 }), P = new THREE.Mesh(new THREE.CylinderGeometry(.07, .1, 7.4, 10), pole); P.position.set(-7.6, 3.7, -17); const arm = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, 1.9, 8), pole); arm.rotation.z = Math.PI / 2; arm.position.set(-6.75, 7.35, -17); g.add(P, arm);
  // apartments with their lights on
  const win = canvasTex(128, 256, (x, w, h) => { x.fillStyle = '#0c111c'; x.fillRect(0, 0, w, h); for (let j = 0; j < 12; j++) for (let i = 0; i < 5; i++) { const r = rnd(); x.fillStyle = r > .72 ? '#e9b970' : r > .6 ? '#9fb9d8' : '#141b29'; x.fillRect(10 + i * 23, 10 + j * 20, 13, 11); } });
  [[-34, -58, 9, 19], [-22, -66, 8, 25], [-8, -72, 11, 17], [6, -64, 8, 22], [17, -70, 10, 27], [30, -60, 9, 18], [41, -52, 10, 23], [-46, -44, 9, 21]].forEach(([x, z, w, h]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 8), new THREE.MeshBasicMaterial({ map: win })); m.position.set(x, h / 2, z); g.add(m); });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(80, 48, 24), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, map: canvasTex(512, 256, (x, w, h) => {
    const im = x.createImageData(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const ph = i / w * Math.PI * 2, th = j / h * Math.PI, c = yardLight(-Math.cos(ph) * Math.sin(th), Math.max(.002, Math.cos(th)), Math.sin(ph) * Math.sin(th), false), k = (j * w + i) * 4; for (let q = 0; q < 3; q++) im.data[k + q] = 255 * Math.pow(Math.min(1, c[q] * .8), 1 / 2.2) + (rnd() - .5) * 2; im.data[k + 3] = 255; } x.putImageData(im, 0, 0); for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(255,255,255,${rnd() * .5})`; x.fillRect(rnd() * w, rnd() * h * .4, 1, 1); } }) })); g.add(sky);
  return g;
}

/* inside the shed: blue tin walls, red roof beams, tube lights, a wet floor and the car lift */
export function buildStudio() {
  const g = new THREE.Group(), led = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), W = 11, D = 15, H = 4.5, M = new THREE.Object3D();
  const spots = []; for (let i = 0; i < 34; i++) spots.push([rnd(), rnd(), .03 + rnd() * .11, .5 + rnd()]);
  const wet = canvasTex(1024, 1024, (x, w, h) => { x.fillStyle = '#5f605f'; x.fillRect(0, 0, w, h); for (let i = 0; i < 42000; i++) { x.fillStyle = `rgba(${rnd() > .5 ? '176,172,164' : '34,34,36'},${.03 + rnd() * .11})`; const r = rnd() * 2; x.fillRect(rnd() * w, rnd() * h, r * 2, r); } spots.forEach(([X, Y, R, a]) => { x.save(); x.translate(X * w, Y * h); x.scale(1, .6 * a + .3); const l = x.createRadialGradient(0, 0, R * w * .4, 0, 0, R * w); l.addColorStop(0, 'rgba(18,20,24,.62)'); l.addColorStop(1, 'rgba(18,20,24,0)'); x.fillStyle = l; x.fillRect(-R * w, -R * w, 2 * R * w, 2 * R * w); x.restore(); }); x.strokeStyle = 'rgba(25,25,28,.6)'; x.lineWidth = 3; for (let i = 0; i <= 3; i++) { x.strokeRect(-9, i * h / 3, w + 18, .1); x.strokeRect(i * w / 3, -9, .1, h + 18); } });
  const see = canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#dcdcdc'; x.fillRect(0, 0, w, h); spots.forEach(([X, Y, R, a]) => { x.save(); x.translate(X * w, Y * h); x.scale(1, .6 * a + .3); const l = x.createRadialGradient(0, 0, R * w * .4, 0, 0, R * w); l.addColorStop(0, 'rgba(120,120,120,.9)'); l.addColorStop(1, 'rgba(120,120,120,0)'); x.fillStyle = l; x.fillRect(-R * w, -R * w, 2 * R * w, 2 * R * w); x.restore(); }); }); see.colorSpace = THREE.NoColorSpace;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ map: wet, alphaMap: see, roughness: .34, transparent: true })); floor.rotation.x = -Math.PI / 2; floor.renderOrder = 1; g.add(floor);
  const under = new THREE.Mesh(new THREE.PlaneGeometry(50, 50), new THREE.MeshBasicMaterial({ color: 0x0a0d12 })); under.rotation.x = -Math.PI / 2; under.position.y = -4.6; g.add(under);
  const skinT = tin(BLUE, 1), wallM = [];
  const wall = (w, x, z, r) => { const t = skinT.clone(); t.repeat.set(w * 3, 1); t.needsUpdate = true; const mat = new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 4, roughness: .55, metalness: .15 }); wallM.push(mat); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, H), mat); m.position.set(x, H / 2, z); m.rotation.y = r; g.add(m); const f = m.clone(); f.scale.y = -1; f.position.y = -H / 2; f.material = mat.clone(); f.material.side = THREE.BackSide; g.add(f); };
  wall(W, 0, -D / 2, 0); wall(D, -W / 2, 0, Math.PI / 2); wall(D, W / 2, 0, -Math.PI / 2); wall(W, 0, D / 2, Math.PI);
  const sheet = canvasTex(64, 8, (x, w, h) => { const l = x.createLinearGradient(0, 0, w, 0); [[0, '#7d858c'], [.3, '#b9c1c8'], [.6, '#79818a'], [1, '#7d858c']].forEach(s => l.addColorStop(...s)); x.fillStyle = l; x.fillRect(0, 0, w, h); }, [26, 1]);
  const top = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ map: sheet, roughness: .8, emissive: 0x9fb2c4, emissiveMap: sheet, emissiveIntensity: .20 })); top.rotation.x = Math.PI / 2; top.position.y = H; g.add(top);
  // red oxide roof beams
  const bars = []; for (let z = -6; z <= 6.01; z += 2.4) { bars.push([0, H - .62, z, W, 0], [0, H - .08, z, W, 0]); for (let k = 0; k < 14; k++) { const x0 = -W / 2 + k * W / 14; bars.push([x0 + W / 28, H - .35, z, Math.hypot(W / 14, .54), (k % 2 ? -1 : 1) * Math.atan2(.54, W / 14)]); } }
  const beams = new THREE.InstancedMesh(new THREE.BoxGeometry(1, .055, .055), new THREE.MeshStandardMaterial({ color: 0xa63c22, roughness: .7 }), bars.length); bars.forEach(([x, y, z, l, a], i) => { M.position.set(x, y, z); M.rotation.set(0, 0, a); M.scale.set(l, 1, 1); M.updateMatrix(); beams.setMatrixAt(i, M.matrix); }); g.add(beams);
  // tube lights, and the same tubes seen in the wet floor
  const tubes = []; for (let z = -6; z <= 6.01; z += 2.4) for (const x of [-2.8, 0, 2.8]) tubes.push([x, z]); M.scale.set(1, 1, 1); M.rotation.set(0, 0, 0);
  const T = new THREE.InstancedMesh(new THREE.BoxGeometry(1.7, .06, .06), led, tubes.length * 2); tubes.forEach(([x, z], i) => { M.position.set(x, H - .72, z); M.updateMatrix(); T.setMatrixAt(i, M.matrix); M.position.y = -(H - .72); M.updateMatrix(); T.setMatrixAt(i + tubes.length, M.matrix); }); g.add(T);
  // the shop's name on the back wall
  const signM = new THREE.MeshBasicMaterial({ map: canvasTex(2048, 440, nameBoard) }), sign = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 1.16), signM); sign.position.set(0, 2.72, -D / 2 + .06); g.add(sign); const s2 = sign.clone(); s2.scale.y = -1; s2.position.y *= -1; s2.material = signM.clone(); s2.material.side = THREE.BackSide; g.add(s2);
  // the lift: a steel ram and the frame that carries the car
  const lift = new THREE.Group(), steel = new THREE.MeshStandardMaterial({ color: 0xc9d0d6, roughness: .25, metalness: .9 }), iron = new THREE.MeshStandardMaterial({ color: 0x2b3036, roughness: .6, metalness: .4 });
  const ram = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, 1, 28), steel); lift.add(ram); const frame = new THREE.Group(); [[0, 0, .34, 3.2], [-.42, 0, .13, 3.0], [.42, 0, .13, 3.0]].forEach(([x, z, w, l]) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, .09, l), iron); b.position.set(x, 0, z); frame.add(b); }); for (const z of [-1.1, 1.1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(1.3, .08, .16), iron); b.position.z = z; frame.add(b); } lift.add(frame); g.add(lift);
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(.3, .34, .07, 28), iron); collar.position.y = .03; g.add(collar);
  // suds on the wet floor
  const suds = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 8), new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: .9, color: 0xffffff, map: canvasTex(1024, 1280, (x, w, h) => { for (let i = 0; i < 70; i++) { const a = rnd() * 6.3, q = .55 + rnd() * .4, X = w / 2 + Math.cos(a) * q * w * .45, Y = h / 2 + Math.sin(a) * q * h * .45, R = 24 + rnd() * 70, l = x.createRadialGradient(X, Y, 0, X, Y, R); l.addColorStop(0, `rgba(235,243,250,${.12 + rnd() * .3})`); l.addColorStop(1, 'rgba(235,243,250,0)'); x.fillStyle = l; x.fillRect(X - R, Y - R, R * 2, R * 2); for (let k = 0; k < R * 5; k++) { const t = rnd() * 6.3, d = R * (rnd() + rnd()) * .62; x.fillStyle = `rgba(255,255,255,${.08 + rnd() * .3})`; x.beginPath(); x.arc(X + Math.cos(t) * d, Y + Math.sin(t) * d * .7, .6 + rnd() * rnd() * 4.5, 0, 7); x.fill(); } } }) })); suds.rotation.x = -Math.PI / 2; suds.position.y = .006; suds.renderOrder = 2; g.add(suds);
  // things that live in a wash shed
  const tyre = (x, y, z, r = 0) => { const m = new THREE.Mesh(new THREE.TorusGeometry(.25, .095, 12, 26), new THREE.MeshStandardMaterial({ color: 0x16171a, roughness: .9 })); m.position.set(x, y, z); m.rotation.set(Math.PI / 2, r, 0); g.add(m); }; [[4.6, .1, -5.9], [4.62, .28, -5.86], [4.57, .46, -5.92], [4.62, .64, -5.88], [3.9, .1, -6.3], [3.92, .28, -6.28]].forEach(q => tyre(...q));
  const drum = (x, z, c, h = .9, r = .29) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 28), new THREE.MeshStandardMaterial({ color: c, roughness: .45 })); m.position.set(x, h / 2, z); g.add(m); }; drum(-4.7, -5.8, 0x0f56b4); drum(-4.0, -6.3, 0x0f56b4); drum(-4.8, 1.7, 0xf0b41c, .36, .2); drum(4.8, 1.3, 0xe5531d, .36, .2);
  g.userData = { led, sign: signM, floor: floor.material, wallM, ram, frame, board: [sign, s2] };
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
