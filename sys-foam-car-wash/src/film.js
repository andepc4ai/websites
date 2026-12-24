import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { U, patch, hand, HAND } from './surface.js';
import { envMap, yardLight, studioLight, buildYard, buildStudio, particles, rnd, reseed } from './world.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

/* camera: scroll position, eye, target, field of view. "cut" jumps instead of gliding. */
const SHOTS = [
  [.00, [3.2, .95, 5.0], [0, .72, .1], 33],
  [.08, [2.9, .85, 4.7], [0, .70, .2], 33],
  [.17, [2.05, .62, 3.1], [.62, .56, 1.2], 34],
  [.235, [.7, 1.75, 3.0], [.05, .95, .3], 38],
  [.285, [.10, 1.21, .47], [-.04, .70, -.8], 66],
  [.40, [-.12, 1.17, .44], [.18, .60, -.8], 66],
  [.405, [-2.9, .42, 3.6], [0, .85, .2], 44, 1],
  [.455, [-2.3, .5, 3.1], [0, 1.45, .1], 46],
  [.535, [-3.9, 1.25, 3.5], [0, 1.62, 0], 38],
  [.62, [-4.5, 1.5, .4], [0, 1.72, 0], 38],
  [.69, [-3.6, 1.2, -3.0], [0, .9, 0], 40],
  [.695, [-.12, 1.17, .44], [.18, .60, -.8], 66, 1],
  [.80, [.10, 1.21, .47], [-.02, .70, -.8], 66],
  [.805, [3.3, .75, 4.9], [0, .78, 0], 36, 1],
  [.90, [-.9, 1.0, 6.3], [0, .95, 0], 34],
  [1.0, [-3.6, 1.25, 5.4], [0, .9, 0], 35],
];
export async function createFilm(canvas, { base = '', mobile, onload }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.debug.checkShaderErrors = false; // checking makes the page wait for the graphics card
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(35, 1, .04, 120);
  const breathe = () => new Promise(r => setTimeout(r)), pm = new THREE.PMREMGenerator(renderer), envs = {};
  envs.yard = envMap(pm, yardLight); await breathe(); envs.studio = envMap(pm, studioLight); pm.dispose(); await breathe();
  await Promise.all(['700', '800', '900'].map(w => document.fonts?.load?.(w + ' 40px Rubik'))).catch(() => {});
  const yard = buildYard(), studio = buildStudio(); scene.add(yard, studio);
  const fog = new THREE.FogExp2(0x141824, .017);
  const sun = new THREE.DirectionalLight(0xffb060, 1.1); sun.position.set(-4.2, 4.6, -9); scene.add(sun);
  const key = new THREE.DirectionalLight(0xffffff, 0); key.position.set(1, 5, 2); scene.add(key);
  const cabin = new THREE.PointLight(0xfff1e0, 0, 3.4, 1.3); cabin.position.set(0, 1.3, -.15);

  const plate = () => { const c = document.createElement('canvas'); c.width = 512; c.height = 110; const x = c.getContext('2d'); x.fillStyle = '#f4f3ee'; x.fillRect(0, 0, 512, 110); x.strokeStyle = '#111'; x.lineWidth = 5; x.strokeRect(5, 5, 502, 100); x.fillStyle = '#1d3f9b'; x.fillRect(12, 60, 40, 36); x.fillStyle = '#fff'; x.font = '700 17px sans-serif'; x.textAlign = 'center'; x.fillText('IND', 32, 84); x.fillStyle = '#111'; x.font = '600 88px Teko, sans-serif'; x.font = '700 66px Rubik'; x.textAlign = 'center'; x.fillText('TS 00 SY 0000', 282, 79, 430); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

  /* ---- the car ---- */
  await breathe();
  const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(base + 'model/car.glb', e => onload?.(Math.min(1, e.loaded / (e.total || 1323000)) * .8));
  await breathe();
  const rig = new THREE.Group(), car = new THREE.Group(); car.add(gltf.scene); car.scale.x = -1; /* right-hand drive */ rig.add(car); scene.add(rig);
  const inner = /^(Trim|Skin|Carpet|Headliner_Dark|Seat|Seat_Cloth|Screens|Screen_Edge|Speaker|Belt|Belt_Red|Pedal)$/, wheels = [], lamps = [];
  const mats = new Map();
  car.traverse(o => {
    if (/^Wheel_[FR][LR]$/.test(o.name)) wheels.push(o);
    if (!o.isMesh) return;
    const src = o.material; if (!mats.has(src)) {
      let m = src; const n = src.name;
      if (n === 'Glass') { m = new THREE.MeshPhysicalMaterial({ name: n, color: 0x0a0e11, roughness: .02, metalness: 0, transparent: true, opacity: .36, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.3 }); patch(m, 'glass'); }
      else if (/^Lens/.test(n)) { m.depthWrite = false; patch(m, 'glass'); }
      else {
        if (n === 'Paint_Red') { m = new THREE.MeshPhysicalMaterial({ name: n, color: new THREE.Color(.36, .003, .006), metalness: .5, roughness: .30, clearcoat: 1, clearcoatRoughness: .02 }); }
        if (n === 'Caliper_Red') m.color.setRGB(.10, .10, .11);
        if (n === 'Plate') m = new THREE.MeshStandardMaterial({ name: n, color: 0xf4f3ee, roughness: .5 });
        if (n === 'Screens') { m.map.wrapS = m.map.wrapT = THREE.RepeatWrapping; }
        if (n === 'LED' || n === 'Projector') { m.emissive.set(0xf2f6ff); lamps.push([m, n === 'LED' ? 9 : 3]); } if (n === 'LED_Red') lamps.push([m, 2.4]);
        patch(m, inner.test(n) ? 'in' : 'out');
      }
      mats.set(src, m);
    }
    o.material = mats.get(src);
  });
  rig.add(cabin);
  { const m = patch(new THREE.MeshStandardMaterial({ map: plate(), roughness: .5 }), 'out'); for (const [y, z, a] of [[.40, 2.136, 0], [.79, -2.104, Math.PI]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(.5, .108), m); p.position.set(0, y, z); p.rotation.y = a; rig.add(p); } }
  { const m = patch(new THREE.MeshStandardMaterial({ color: 0x1c1d20, roughness: .8 }), 'out'), p = new THREE.Mesh(new THREE.BoxGeometry(1.36, .02, 3.5, 24, 1, 60), m); p.name = 'pan'; p.position.set(0, .15, 0); car.add(p); } // closes the floor, which this shed shows from below
  // the floor shows a true reflection: the same car, upside down
  const mirror = new THREE.Group(); mirror.scale.y = -1; const twin = car.clone(); mirror.add(twin); studio.add(mirror);
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 5.5), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.filter = 'blur(13px)'; x.fillStyle = '#000'; x.fillRect(30, 20, 68, 88); x.fillRect(34, 24, 60, 80); return new THREE.CanvasTexture(c); })() })); shade.rotation.x = -Math.PI / 2; shade.position.y = .012; shade.renderOrder = 2; rig.add(shade);

  /* ---- what people leave behind ---- */
  rig.updateMatrixWorld(true);
  // heights where each crumb and wrapper lands on this car's seats, in the order they are placed (measured once with a raycaster)
  const LAND = [.565,.552,.584,.557,.594,.556,.582,.19,.556,.83,.561,.581,.19,.64,.565,.563,.755,.558,.584,.19,.632,.564,.562,.583,.581,.521,.564,.582,.564,.553,.722,.581,.575,.829,.561,.854,.581,.829,.555,.551,.584,.8,.738,.557,.55,.572,.581,.581,.55,.558,.58,.58,.58,.19,.555,.624,.933,.639,.56,.561,.938,.576,.584,.643,.553,.571,.579,.63,.19,.563,.579,1.002,.953,.19,.19,.574,.579,.577,.561,.19,.574,.58,.594,.845,.19,.838,.579,.856,.553,.19,.71,.577,.963,.561,.19,.591,.771,.574,.543,.19,.597,.576,.944,.563,.559,.618,.89,.579,.551,.554,.622,.583,.574,.894,.558,1.01,.559,.576,.562,.557,.582,.58,.986,.559,.56,1.01,.723,.583,.559,.19,.58,.583,.583,.834,.19,.986,.57,.576,.542,.552,.871,.577,.865,.552,.19,.58,.719,.575,.557,.19,.631,.58,.888,.831,.573,.576,.582,.578,.556,.561,.928,.572,.573,.553,.577,.58,.615,.579,.55,.533,.752,.582,.578,.556,.19,.581,.572,.818,.555,.556,.957,.668,.576,.524,.555,.573,.893,.775,.556,.549,.575,.884,.574,.568,.553,.574,.573,.583,.695,.56,.629,.68,1.005,.554,.19,.575,.941,.766,.556,.554,.573,.581,.574,.553,.551,.583,.582,.581,.553,.19,.571,.573,.712,.56,.19,.575,.982,.583,.556,.552,.963,.581,.58,.517,.19,.58,.817,.575,.564,.559,.574,.58,.58,.19,.19,.849,.584,.576,.555,.19,.976,.579,.746,.555,.555,.623,.566,.569,.562,.19,.583,.574,.581,.562,.19,.638,.952,.766,.561,.19,.661,.582,.557,.564,.552,.614,.582,.679,.548,.553,.653,.806,.674,.19,.19,.619,.576,.681,.557,.547,.573,.831,.58,.557,.19,.574,.57,.579,.549,.19,.801,.576,.755,.557,.515,.581,.58,.578,.563,.564,.579,.572,.788,.562,.561,.585,.575,.974,.19,.556,.668,.62,.584,.19,.19,.581,.577,.547,.554,.548,.577,.583,.584,.19,.563,.917,.578,.561,.558,.19,.852,.969,.605,.541,.571,.58,.775,.584,.555,.559,.898,.99,.582,.19,.562,.58,.616,.705,.525,.19,.787,.575,.575,.562,.547,.568,.794,.581,.554,.19,.573,.583,.547,.553,.19,.571,.672,.572,.19,.558,.811,.632,.583,.19,.547,.57,.579,.866,.558,.19,.575,.58,.574,.564,.557,.574,.574,.967,.552,.19,.582,.994,.572,.551,.562,.575,.58,.571]; let landed = 0; const land = () => LAND[landed++ % LAND.length];
  reseed(131774469); const mess = new THREE.Group(); rig.add(mess); const items = [];
  const put = (o, x, z, lift, rot = [rnd() * 3, rnd() * 6, rnd() * 3], from) => { o.position.set(x, land(x, z, from) + lift, z); o.rotation.set(...rot); mess.add(o); items.push({ o, p: o.position.clone(), r: o.rotation.clone(), d: rnd() }); };
  const S = (c, r = .8, extra) => new THREE.MeshStandardMaterial({ color: c, roughness: r, side: THREE.DoubleSide, ...extra });
  const crush = (g, k) => { const p = g.attributes.position, m = new Map(); for (let i = 0; i < p.count; i++) { const K = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(4)).join(); if (!m.has(K)) m.set(K, 1 + (rnd() - .5) * k); const s = m.get(K); p.setXYZ(i, p.getX(i) * s, p.getY(i) * s, p.getZ(i) * s); } g.computeVertexNormals(); return g; };
  const paper = () => new THREE.Mesh(crush(new THREE.IcosahedronGeometry(.036 + rnd() * .02, 2), .55), S(0xe9e2d2, .95, { flatShading: true }));
  const packet = c => { const g = new THREE.PlaneGeometry(.15, .2, 12, 16), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.sin(x * 40) * .008 + Math.sin(y * 55 + x * 30) * .009 + Math.cos(x * 20) * .03 + (rnd() - .5) * .005); } g.computeVertexNormals(); return new THREE.Mesh(g, S(c, .28, { metalness: .55 })); };
  const bottle = () => { const g = new THREE.Group(), pts = [[0, 0], [.031, 0], [.033, .01], [.031, .05], [.033, .06], [.031, .1], [.033, .13], [.024, .165], [.012, .185], [.012, .2]].map(p => new THREE.Vector2(...p)); g.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 18), new THREE.MeshPhysicalMaterial({ color: 0xbfe0ea, roughness: .12, transparent: true, opacity: .5, side: THREE.DoubleSide }))); const cap = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, .016, 14), S(0x1b62c4, .5)); cap.position.y = .205; const lab = new THREE.Mesh(new THREE.CylinderGeometry(.0342, .0342, .045, 18, 1, true), S(0x2f7fd0, .6)); lab.position.y = .095; g.add(cap, lab); return g; };
  const cup = () => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.CylinderGeometry(.036, .027, .085, 20, 1, true), S(0xd8c9ae, .85))); const b = new THREE.Mesh(new THREE.CircleGeometry(.033, 18), S(0x3a1d0d, .3)); b.rotation.x = -Math.PI / 2; b.position.y = -.01; g.add(b); return g; };
  const dry = () => { const s = new THREE.Shape(); s.moveTo(0, -.035); s.quadraticCurveTo(.022, 0, 0, .04); s.quadraticCurveTo(-.022, 0, 0, -.035); return new THREE.Mesh(new THREE.ShapeGeometry(s, 5), S([0x7a4a1c, 0x94682a, 0x5d3a18][Math.floor(rnd() * 3)], .9)); };
  const spots = { seatL: [-.36, .06], seatR: [.36, .06], mid: [0, -.86], footL: [-.38, -.84], footR: [.38, -.84] };
  const at = (k, a = .16) => [spots[k][0] + (rnd() - .5) * a * 2, spots[k][1] + (rnd() - .5) * a * 2];
  for (let i = 0; i < 15; i++) put(paper(), ...at(['seatL', 'seatR', 'footL', 'seatR', 'footR', 'seatL', 'mid'][i % 7], .15), .03);
  [[0xc7241c, 'seatL'], [0xe39a12, 'mid'], [0x1c7a3a, 'seatR'], [0x274fb0, 'footL'], [0xd8641a, 'seatL'], [0x7a1fa0, 'footR'], [0xe8c21c, 'seatR']].forEach(([c, k]) => put(packet(c), ...at(k, .11), .035, [-1.35, rnd() * 6, rnd()]));
  put(bottle(), ...at('seatR', .08), .035, [Math.PI / 2, 0, .7]); put(bottle(), ...at('footL', .1), .035, [Math.PI / 2, 0, 2.2]); put(bottle(), ...at('footR', .1), .035, [Math.PI / 2, 0, 1.2]); put(bottle(), ...at('seatL', .1), .035, [Math.PI / 2, 0, -.5]);
  put(cup(), ...at('mid', .06), .04, [1.35, 0, .4]); put(cup(), ...at('footR', .08), .035, [1.4, 0, 1.9]);
  for (let i = 0; i < 40; i++) put(dry(), ...at(['seatL', 'seatR', 'mid', 'footL', 'footR'][i % 5], .2), .008, [-1.45 + rnd() * .3, rnd() * .4, rnd() * 6]);
  const crumbs = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(.0045, 0), S(0xc79a5a, .9), 340), M = new THREE.Object3D(), cp = [];
  for (let i = 0; i < 340; i++) { const [x, z] = at(['seatL', 'seatR', 'mid', 'footL', 'footR'][i % 5], .24); cp.push([x, land(x, z) + .004, z, .5 + rnd() * 1.4]); } mess.add(crumbs);
  // vacuum nozzle
  const vac = new THREE.Group(); { const b = S(0x15171a, .4), n = new THREE.Mesh(new THREE.CylinderGeometry(.018, .07, .13, 4), b); n.rotation.y = Math.PI / 4; n.scale.z = .45; const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, .06, 0], [.02, .2, .02], [.18, .42, .08], [.7, .62, .2], [1.8, .5, .5]].map(p => new THREE.Vector3(...p))), 40, .02, 12), b); vac.add(n, t); } vac.visible = false; rig.add(vac);

  /* ---- air, dust, foam and water ---- */
  const P = {
    trail: particles(mobile ? 90 : 170, { size: 1.5, color: 0x8f8790, soft: 1.7, path: `float l=fract(s.x+t*.33); p=vec3((s.y>.5?.95:-.95)+(s.z-.5)*(.5+l*2.6),.15+l*(.5+s.w*1.2),v.x-1.2-l*(1.+v.y*5.)+(s.w-.5)); a=(1.-l)*smoothstep(0.,.12,l)*.34; z=.35+l*1.5;` }),
    haze: particles(mobile ? 160 : 420, { size: .028, color: 0xffd9a0, soft: 1, path: `p=vec3((s.x-.5)*11.,s.y*3.2,(s.z-.5)*12.); p+=vec3(sin(t*.3+s.w*20.),sin(t*.22+s.x*30.)*.5,cos(t*.26+s.y*20.))*.5; a=.25+.45*s.w; z=.4+s.w;` }),
    smell: particles(26, { size: .34, color: 0x9aa84a, soft: 1.6, path: `float l=fract(s.x+t*.07); p=vec3((s.y-.5)*1.1+sin(t*.6+s.w*9.+l*5.)*.12,.62+l*.68,-1.05+s.z*1.1); a=sin(l*3.14)*.17; z=.5+l*1.1;` }),
    motes: particles(120, { size: .008, color: 0xffe2b0, soft: 1, path: `p=vec3((s.x-.5)*1.3,.6+fract(s.y+t*.012)*.75,-1.1+s.z*1.3); p.x+=sin(t*.4+s.w*12.)*.05; a=.75*s.w; z=.6+s.w;` }),
    snow: particles(mobile ? 160 : 420, { size: .16, color: 0xf6fbff, soft: 1.2, path: `float l=fract(s.x+t*.55); vec3 A=vec3(-2.6,2.2,mix(-2.,2.4,fract(s.w+t*.05))); vec3 B=vec3((s.y-.6)*1.5,1.45-s.w*.6,A.z+(s.z-.5)*1.4); p=mix(A,B,l); p.y+=sin(l*3.14)*.3; a=smoothstep(0.,.1,l)*(1.-l*l)*.6; z=.35+l*1.1;` }),
    jet: particles(mobile ? 500 : 1300, { size: .05, color: 0xdff3ff, soft: 1.4, path: `float l=fract(s.x+t*2.6); vec3 A=vec3(-2.7,1.5,v.x+.35); vec3 B=vec3(mix(-.92,.3,s.y*s.y),mix(.2,1.48,s.y),v.x+(s.z-.5)*.34); float h=.62; if(l<h){ p=mix(A,B,l/h); a=.55; z=.55; } else { float m=(l-h)/(1.-h); p=B+vec3(-(.2+s.w)*m*1.1,(s.z*.9-.1)*m-1.5*m*m,(s.w-.5)*m*1.3); a=.6*(1.-m); z=.5+m*.7; }` }),
    mist: particles(mobile ? 40 : 90, { size: 1.0, color: 0xcfe6f4, soft: 1.7, path: `float l=fract(s.x+t*.4); p=vec3(-1.+(s.y-.7)*1.4-l*.5,.2+s.z*.9+l*.35,v.x+(s.w-.5)*1.4); a=sin(l*3.14)*.13; z=.5+l;` }),
    cool: particles(110, { size: .05, color: 0x9fdcff, soft: 1.6, path: `float l=fract(s.x+t*.35); float r=floor(s.y*4.)/3.-.5; p=vec3(r*1.15+sin(l*6.+s.w*6.)*.05,.98+sin(l*5.+s.z*6.)*.04-l*.08,.36-l*1.3); a=sin(l*3.14)*.32; z=.35+l*.8;`, blending: THREE.AdditiveBlending }),
    spray: particles(mobile ? 160 : 360, { size: .045, color: 0xe2f4ff, soft: 1.3, path: `float l=fract(s.x+t*2.4); vec3 o=normalize(vec3(v.x,max(.15,v.y-.55),v.z*.12)); vec3 d=normalize(vec3(s.y,s.z,s.w)*2.-1.); d=normalize(d+o*1.05); p=v.xyz+d*l*(.16+.5*s.y); p.y-=l*l*.35; a=(1.-l)*.75; z=.45+l*.9;` }),
    glow: particles(2, { size: 1.7, color: 0xeaf3ff, soft: 3, path: `p=vec3((position.x>.0?1.:-1.)*.72,.66,1.98); a=.8;`, blending: THREE.AdditiveBlending }),
  };
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(7, 9.6), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, map: (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 256; const x = c.getContext('2d'); x.filter = 'blur(12px)'; for (const X of [50, 78]) { const l = x.createLinearGradient(0, 256, 0, 0); l.addColorStop(0, 'rgba(255,244,220,.85)'); l.addColorStop(.35, 'rgba(255,240,210,.35)'); l.addColorStop(1, 'rgba(255,240,210,0)'); x.fillStyle = l; x.beginPath(); x.moveTo(X - 7, 236); x.lineTo(X + 7, 236); x.lineTo(X + 17, 34); x.lineTo(X - 17, 34); x.fill(); } return new THREE.CanvasTexture(c); })() })); beam.rotation.set(-Math.PI / 2, 0, Math.PI); beam.position.set(0, .02, 6.6); beam.renderOrder = 3; rig.add(beam);
  const flare = new THREE.Sprite(new THREE.SpriteMaterial({ blending: THREE.AdditiveBlending, depthWrite: false, fog: false, color: 0xffb066, map: (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), l = x.createRadialGradient(128, 128, 0, 128, 128, 128); [[0, 'rgba(255,244,220,1)'], [.07, 'rgba(255,214,150,.9)'], [.2, 'rgba(255,160,80,.33)'], [.5, 'rgba(255,120,50,.09)'], [1, 'rgba(255,110,40,0)']].forEach(q => l.addColorStop(...q)); x.fillStyle = l; x.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); })() })); flare.position.set(-5.85, 7.25, -17); flare.scale.setScalar(6.5); yard.add(flare);
  P.glow.geometry.attributes.position.setX(0, 1); P.glow.geometry.attributes.position.setX(1, -1);
  scene.add(P.trail, P.haze, P.snow, P.jet, P.mist, P.spray); rig.add(P.smell, P.motes, P.cool, P.glow);
  Object.values(P).forEach(p => { p.renderOrder = 5; });

  /* ---- size and framing ---- */
  let W = 1, H = 1, dpr = 1;
  const resize = () => { W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight; dpr = Math.min(devicePixelRatio || 1, W < 860 ? 1.75 : 1.5) * quality; renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); camera.aspect = W / H; Object.values(P).forEach(p => { p.material.uniforms.px.value = H * dpr; }); };
  let quality = 1; resize();
  const eye = new THREE.Vector3(), aim = new THREE.Vector3(), a3 = new THREE.Vector3();
  const show = (p, k) => { p.visible = k > .003; p.material.uniforms.k.value = k; };

  let prep = false, chapter = 0;
  /* ---- the visitor's own hands: wash by moving over the car, turn it in the studio ---- */
  const live = { engine: 0, kick: 0, turn: 0, spray: 0 }, ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), hit = new THREE.Vector3(), was = new THREE.Vector3(), skin = []; let had = false;
  car.traverse(o => { if (o.isMesh && !inner.test(o.material.name)) skin.push(o); });
  // a coarse block model of the car's outside, so finding where the water lands takes no time
  const solid = new Uint8Array(HAND.n[0] * HAND.n[1] * HAND.n[2]), cell = v => { const q = [v.x, v.y, v.z].map((c, i) => Math.floor((c - HAND.min[i]) / HAND.size[i] * HAND.n[i])); return q.some((c, i) => c < 0 || c >= HAND.n[i]) ? -1 : (q[2] * HAND.n[1] + q[1]) * HAND.n[0] + q[0]; };
  { rig.updateMatrixWorld(true); const inv = rig.matrixWorld.clone().invert(), M4 = new THREE.Matrix4(), T = [0, 1, 2].map(() => new THREE.Vector3()), q = new THREE.Vector3();
    for (const o of skin) { M4.multiplyMatrices(inv, o.matrixWorld); const P0 = o.geometry.attributes.position, I = o.geometry.index, N = I ? I.count : P0.count;
      for (let i = 0; i < N; i += 3) { for (let k = 0; k < 3; k++) T[k].fromBufferAttribute(P0, I ? I.getX(i + k) : i + k).applyMatrix4(M4); const n = Math.max(1, Math.min(60, Math.ceil(Math.max(T[0].distanceTo(T[1]), T[1].distanceTo(T[2]), T[0].distanceTo(T[2])) / .035)));
        for (let a = 0; a <= n; a++) for (let b = 0; a + b <= n; b++) { q.copy(T[0]).multiplyScalar(1 - (a + b) / n).addScaledVector(T[1], a / n).addScaledVector(T[2], b / n); const c = cell(q); if (c >= 0) solid[c] = 1; } } } }
  const land3 = (o, d, out) => { for (let k = Math.max(0, o.length() - 3); k < o.length() + 3.5; k += .03) { out.copy(o).addScaledVector(d, k); const c = cell(out); if (c >= 0 && solid[c]) return true; } return false; }, ro = new THREE.Vector3(), rd3 = new THREE.Vector3();
  const wipe = (v, r) => { const [X, Y, Z] = HAND.n, g = HAND.size.map((s, i) => s / HAND.n[i]), c = [v.x, v.y, v.z].map((q, i) => (q - HAND.min[i]) / g[i] - .5), e = g.map(q => r / q), d = hand.image.data; const lo = c.map((q, i) => Math.max(1, Math.ceil(q - e[i]))), hi = c.map((q, i) => Math.min(HAND.n[i] - 2, Math.floor(q + e[i])));
    for (let z = lo[2]; z <= hi[2]; z++) for (let y = lo[1]; y <= hi[1]; y++) for (let x = lo[0]; x <= hi[0]; x++) { const q = Math.hypot((x - c[0]) / e[0], (y - c[1]) / e[1], (z - c[2]) / e[2]); if (q < 1) { const i = (z * Y + y) * X + x, a = 255 * Math.min(1, (1 - q) * 1.9); if (a > d[i]) d[i] = a; } } };
  const api = {
    live,
    /* x, y from -1 to 1 on the picture. Returns true when the water lands on the car. */
    wash(x, y, r = .17) {
      ray.setFromCamera(ndc.set(x, y), camera); rig.worldToLocal(ro.copy(ray.ray.origin)); rd3.copy(ray.ray.origin).add(ray.ray.direction); rig.worldToLocal(rd3).sub(ro).normalize(); if (!land3(ro, rd3, hit)) { had = false; return false; }
      rig.localToWorld(a3.copy(hit)); P.spray.material.uniforms.v.value.set(a3.x, a3.y, a3.z, 0);
      const far = had ? hit.distanceTo(was) : 9, n = far < .9 ? Math.min(8, Math.ceil(far / .07)) : 1; for (let i = 1; i <= n; i++) wipe(a3.lerpVectors(was, hit, n === 1 ? 1 : i / n), r);
      was.copy(hit); had = true; hand.needsUpdate = true; return true;
    },
    lift() { had = false; },
    renderer, resize, info: () => renderer.info.render,
    setQuality(q) { quality = q; resize(); },
    /* p: place in the film 0..1, t: seconds, drive: 0..1 arrival, compare: null or 0..1 */
    draw(p, t, drive = 1, compare = null, sway = [0, 0], raw = null) {
      const inYard = p < .4025, wash = p >= .4025 && p < .6925, inside2 = p >= .6925 && p < .8025, final = p >= .8025, small = W < 860;
      const ch = inYard ? 1 : wash ? 2 : inside2 ? 3 : 4; if (ch !== chapter) { chapter = ch; hand.image.data.fill(0); hand.needsUpdate = true; had = false; }
      // place
      yard.visible = inYard; studio.visible = !inYard; sun.visible = inYard; scene.fog = inYard ? fog : null; shade.material.opacity = inYard ? .75 : .0;
      const on = final ? step(.8025, .835, p) : inside2 ? .8 : 1; // the LED ceiling comes up for the reveal
      scene.environment = inYard ? envs.yard : envs.studio; scene.environmentIntensity = inYard ? 1.05 : lerp(.2, final ? 1.15 : 1.35, on);
      studio.userData.led.color.setScalar(lerp(.08, 1.2, on)); studio.userData.sign.color.setScalar(lerp(.12, .92, on)); key.intensity = inYard ? .5 : lerp(.4, 2.1, on); key.color.set(inYard ? 0xa9c8ff : 0xf2f8ff); key.position.set(inYard ? 6 : 1 + sway[0] * 5, inYard ? 3 : 5, inYard ? 7 : 2 + sway[1] * 2);
      scene.background = null; renderer.setClearColor(inYard ? 0x0b0f1a : 0x0a0d12);
      // dirt, foam, water
      U.uTime.value = t; U.uDirt.value = final ? (compare === null ? 0 : 1) : inside2 ? 0 : 1;
      U.uFoam.value = wash ? step(.415, .53, p) : 0;
      const w = step(.555, .685, p); U.uWipe.value = final ? (compare === null ? -3 : lerp(2.6, -2.6, compare)) : wash ? lerp(2.6, -2.6, w) : inside2 ? -3 : 3;
      U.uWet.value = wash ? step(.55, .6, p) : 0;
      const tidy = inside2 ? step(.705, .785, p) : final ? 1 : 0; U.uIn.value = 1 - tidy;
      // arrival
      const e = 1 - Math.pow(1 - drive, 3), z = inYard ? lerp(-17, 0, e) : 0, speed = Math.pow(1 - drive, 2);
      rig.position.z = z; rig.position.y = inYard ? Math.sin(t * 31) * .006 * speed : 0; rig.rotation.y = mirror.rotation.y = final ? live.turn : 0; if (inYard || final) rig.position.y += (Math.sin(t * 71) * .0011 + Math.sin(t * 43) * .0007) * live.engine; rig.rotation.z = inYard || final ? Math.sin(t * 24) * .009 * live.kick + Math.sin(t * 58) * .0006 * live.engine : 0; rig.rotation.x = -Math.sin(clamp((drive - .72) / .28) * Math.PI) * .012;
      const up = wash ? step(.408, .452, p) * (1 - step(.655, .688, p)) * 1.38 : 0; rig.position.y += up; { const s = studio.userData, top = Math.max(.02, up + .17); s.ram.scale.y = top; s.ram.position.y = top / 2 - .02; s.frame.position.y = top; mirror.position.y = -up; s.board.forEach(b => { b.visible = !wash; }); s.ram.visible = s.frame.visible = wash && up > .03; }
      wheels.forEach(o => { o.rotation.x = z / .325 * (o.userData.s ??= Math.abs(o.rotation.y) > 2 ? -1 : 1); });
      rig.updateMatrixWorld(true); U.uInv.value.copy(rig.matrixWorld).invert();
            lamps.forEach(([m, k]) => { m.emissiveIntensity = final ? k * step(.83, .85, p) * (compare !== null ? .3 : 1) : inYard ? k * (.5 + .4 * live.engine) : 0; });
      // cabin
      const cab = inYard ? step(.22, .28, p) : inside2 ? 1 : final ? .4 : 0; cabin.intensity = cab * lerp(.7, 2.6, tidy); { const g = [...mats.values()].find(m => m.name === 'Glass'); g.visible = !inside2; } cabin.color.set(tidy > .5 ? 0xf3f8ff : 0xffd7a0);
      mess.visible = tidy < .999 && (inYard || inside2); vac.visible = inside2 && tidy > .01 && tidy < .97;
      if (vac.visible) { const a = tidy * Math.PI * 5; vac.position.set(Math.sin(a) * .42, .66 + Math.abs(Math.cos(a * 2)) * .06, -.05 + Math.cos(a * .6) * .16); vac.rotation.z = Math.cos(a) * .12; }
      if (mess.visible) {
        for (const it of items) { const k = step(it.d * .72, it.d * .72 + .2, tidy); it.o.visible = k < 1; it.o.position.lerpVectors(it.p, vac.position, k); it.o.position.y += Math.sin(k * Math.PI) * .12; it.o.rotation.set(it.r.x + k * 5, it.r.y + k * 7, it.r.z); it.o.scale.setScalar(1 - k * .85); }
        cp.forEach(([x, y, zz, s], i) => { const k = step(i / 340 * .75, i / 340 * .75 + .12, tidy); M.position.set(lerp(x, vac.position.x, k), lerp(y, vac.position.y, k), lerp(zz, vac.position.z, k)); M.scale.setScalar(s * (1 - k)); M.updateMatrix(); crumbs.setMatrixAt(i, M.matrix); }); crumbs.instanceMatrix.needsUpdate = true;
      }
      // particles
      for (const o of Object.values(P)) o.material.uniforms.t.value = t;
      P.trail.material.uniforms.v.value.set(z, speed, 0, 0); show(P.trail, inYard ? clamp(speed * 1.6 + .03 + live.kick * .6) * (1 - step(.2, .26, p)) : 0);
      show(P.haze, inYard ? 1 - step(.24, .29, p) * .7 : 0); show(P.smell, inYard ? step(.27, .31, p) : inside2 ? 1 - step(.70, .74, p) : 0); show(P.motes, inYard ? step(.26, .3, p) : inside2 ? 1 - tidy * .9 : 0);
      show(P.snow, wash ? step(.41, .425, p) * (1 - step(.52, .55, p)) : 0);
      const jet = wash ? step(.553, .565, p) * (1 - step(.675, .688, p)) : 0; P.jet.material.uniforms.v.value.x = P.mist.material.uniforms.v.value.x = U.uWipe.value; P.jet.position.y = P.mist.position.y = P.snow.position.y = up; show(P.jet, jet); show(P.mist, jet);
      show(P.cool, inside2 ? step(.745, .775, p) : 0); show(P.glow, final && compare === null ? step(.83, .85, p) * .8 : inYard ? (.45 + live.engine * .4) * (1 - step(.2, .25, p)) : 0); beam.visible = inYard && p < .26; beam.material.opacity = (.55 + .45 * live.engine) * (1 - step(.2, .25, p)); show(P.spray, live.spray);
      // camera
      let i = 0; while (i < SHOTS.length - 2 && p >= SHOTS[i + 1][0]) i++;
      let A = SHOTS[i], B = SHOTS[i + 1]; const k = B[4] ? 0 : step(A[0], B[0], p);
      eye.fromArray(A[1]).lerp(a3.fromArray(B[1]), k); aim.fromArray(A[2]).lerp(a3.fromArray(B[2]), k);
      const cabinShot = (p > .275 && inYard) || inside2, far = small && !cabinShot ? (final && p < .95 ? 1.3 : 1.72) : 1;
      eye.sub(aim).multiplyScalar(far).add(aim); eye.x += sway[0] * (cabinShot ? .05 : .22); eye.y += sway[1] * (cabinShot ? .03 : .1); if (!cabinShot) eye.y = Math.max(.3, eye.y);
      if (drive < 1 && p < .05) { eye.y -= .32 * (1 - e); }
      if (raw) { eye.fromArray(raw[0]); aim.fromArray(raw[1]); A = B = [0, 0, 0, raw[2]]; }
      camera.position.copy(eye); camera.fov = lerp(A[3], B[3], k) * (small && cabinShot ? 1.25 : 1); camera.lookAt(aim);
      // leave room for the words: beside the car on wide screens, below it on phones
      if (small) camera.setViewOffset(W, H, 0, H * (cabinShot ? .10 : .13), W, H); else camera.setViewOffset(W, H, -W * (cabinShot ? .12 : final ? .13 : .17), 0, W, H);
      camera.updateProjectionMatrix();
      if (!prep) renderer.render(scene, camera);
    },
  };
  // get both places ready in the background, so nothing freezes while loading or scrolling
  prep = true; for (const [i, p] of [0, .5].entries()) { api.draw(p, 0); await renderer.compileAsync(scene, camera); onload?.(.9 + i * .1); } prep = false;
  // draw each place once out of sight, and time it: a slower graphics card starts with fewer pixels instead of a stutter
  const gl = renderer.getContext(), px = new Uint8Array(4), timed = p => { const a = performance.now(); api.draw(p, 0); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - a; };
  timed(.5); await breathe(); timed(.17); await breathe(); const ms = Math.min(timed(.17), timed(.17)); api.quality = ms > 60 ? .5 : ms > 36 ? .66 : ms > 24 ? .8 : 1; if (api.quality < 1) api.setQuality(api.quality);
  return api;
}
