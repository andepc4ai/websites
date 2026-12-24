/* GPU hair. Every strand is a ribbon whose path is read from two sets of guide
   curves (draped and windblown) baked into a texture, so length, wave, colour
   and wind can change every frame without touching the CPU. No libraries. */

const DRAPE = [
  [[462,300],[500,380],[548,470],[585,580],[600,720],[598,860],[590,1010],[585,1180]],
  [[448,262],[530,330],[610,430],[655,560],[672,710],[675,860],[672,1010],[668,1180]],
  [[436,228],[560,240],[680,350],[735,510],[752,690],[756,850],[755,1010],[750,1180]],
  [[428,200],[560,150],[730,250],[805,450],[828,660],[835,840],[835,1010],[830,1180]],
  [[424,182],[540,90],[760,140],[865,380],[895,630],[905,830],[905,1010],[895,1180]],
];
const BLOWN = [
  [[462,300],[510,385],[585,490],[700,590],[860,670],[1050,715],[1260,720],[1490,700]],
  [[448,262],[530,330],[635,430],[775,520],[955,585],[1160,615],[1380,600],[1610,560]],
  [[436,228],[560,240],[690,335],[850,425],[1045,480],[1260,490],[1480,455],[1710,395]],
  [[428,200],[560,150],[740,225],[920,320],[1120,365],[1335,355],[1560,300],[1790,225]],
  [[424,182],[540,90],[760,115],[960,200],[1170,235],[1395,205],[1620,130],[1850,45]],
];
const NV = 48, NT = 96, SEG = 44;

const cr = (a, b, c, d, t) =>
  0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);

function sample(set, v, t) {
  const at = (g, x) => {
    const n = g.length - 1, f = Math.min(x * n, n - 1e-6), i = Math.floor(f), k = f - i;
    const p = j => g[Math.max(0, Math.min(n, j))];
    return [0, 1].map(c => cr(p(i - 1)[c], p(i)[c], p(i + 1)[c], p(i + 2)[c], k));
  };
  return at(set.map(g => at(g, t)), v);
}

function bake() {
  const d = new Float32Array(NV * NT * 4);
  for (let y = 0; y < NV; y++) for (let x = 0; x < NT; x++) {
    const a = sample(DRAPE, y / (NV - 1), x / (NT - 1));
    const b = sample(BLOWN, y / (NV - 1), x / (NT - 1));
    d.set([a[0], a[1], b[0], b[1]], (y * NT + x) * 4);
  }
  return d;
}

const VS = `#version 300 es
precision highp float;
precision highp sampler2D;
layout(location=0) in float aV;
layout(location=1) in vec4 aR;
uniform sampler2D uG;
uniform vec2 uRes, uOff, uMouse;
uniform float uScale, uTime, uLen, uWave, uBlow, uWidth, uPush;
out float vAcross; out float vShade; out float vTip; out float vRand;
const float SEG = ${SEG}.0;
vec4 guide(float v, float t){
  float y = clamp(v,0.,1.)*${NV - 1}.0, x = clamp(t,0.,1.)*${NT - 1}.0;
  ivec2 a = ivec2(floor(vec2(x,y))); vec2 f = vec2(x,y)-vec2(a);
  ivec2 b = min(a+1, ivec2(${NT - 1},${NV - 1}));
  return mix(mix(texelFetch(uG,a,0),texelFetch(uG,ivec2(b.x,a.y),0),f.x),
             mix(texelFetch(uG,ivec2(a.x,b.y),0),texelFetch(uG,b,0),f.x), f.y);
}
vec2 path(float t){
  vec4 g = guide(aV, t);
  float b = smoothstep(0.,1., clamp(uBlow*1.5 - aR.x*.5, 0., 1.));
  vec2 p = mix(g.xy, g.zw, b);
  float clump = floor(aV*15. + aR.x*1.3);
  float ph = fract(sin(clump*12.9898)*43758.5)*6.283;
  float loose = smoothstep(.05,1.,t);
  // each strand keeps its own small distance from the guide
  float fly = step(.975, aR.w);
  vec2 off = (aR.yz-.5)*vec2(34.,26.)*loose*(1.+fly*3.2);
  // wave set by the visitor
  float w = smoothstep(.16,.62,t)*uWave;
  float q = t*19. + ph*.55 + aR.y*.5, s = sin(q);
  vec2 wave = mix(vec2(s*44., cos(q)*14.), vec2(cos(q)*14., s*36.), b)*w;
  // air
  float air = loose*loose*(.35+b*1.9);
  vec2 wind = vec2(
    sin(uTime*.9 + t*3.2 + aV*2.6 + aR.x*.6)*9.,
    sin(uTime*1.25 - t*5.4 + aV*3.4 + ph*.12)*21.*b) * air;
  p += off + wave + wind;
  vec2 d = p-uMouse; float m = exp(-dot(d,d)/16000.)*uPush*loose;
  p += normalize(d+.001)*m*46.;
  return p;
}
void main(){
  float s = float(gl_VertexID/2)/SEG;
  float side = float(gl_VertexID%2)*2.-1.;
  float L = clamp(uLen*(1.-aR.z*.045), .02, 1.);
  float t = s*L;
  vec2 p = path(t), q = path(t+.006);
  vec2 T = normalize(q-p+vec2(1e-4,0.));
  vec2 N = vec2(-T.y,T.x);
  float taper = mix(1., .35, smoothstep(.72,1.,s));
  vec2 px = uOff + p*uScale + N*side*uWidth*taper*(.7+aR.x*.7);
  gl_Position = vec4(px/uRes*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
  // strand highlight (Kajiya-Kay), light from upper left
  float c = dot(T, normalize(vec2(-.62,-.78)));
  float k = sqrt(max(0.,1.-c*c));
  float band = .5+.5*sin(aV*19.+aR.x*2.4);
  vShade = pow(k,9.)*(.45+.55*band)*(.35+aR.y*.9);
  // soft bands of light that lie across the hair, like a gloss after a hair spa
  float g1 = (t-.30-aV*.05-sin(aV*11.)*.018)/.045, g2 = (t-.60-sin(aV*8.+1.)*.03)/.06;
  vShade += (exp(-g1*g1)*.62 + exp(-g2*g2)*.34)*(.25+aR.y*.95)
          + uWave*.30*pow(.5+.5*cos(t*19.+aV*9.),4.)*smoothstep(.3,.7,t)*aR.y;
  vAcross = side; vTip = s; vRand = aR.x;
}`;

const FS = `#version 300 es
precision mediump float;
in float vAcross; in float vShade; in float vTip; in float vRand;
uniform vec3 uBase, uHi;
out vec4 o;
void main(){
  float a = 1.-smoothstep(.55,1.,abs(vAcross));
  a *= .92*(1.-smoothstep(.9,1.,vTip)*.6);
  vec3 c = mix(uBase*(.55+vRand*.75), uHi, clamp(vShade,0.,1.));
  o = vec4(c*a, a);
}`;

export function createHair(canvas, { count }) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!gl) return null;
  let prog, U, vao;

  function init() {
    const sh = (type, src) => {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    };
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    U = new Proxy({}, { get: (o, k) => (o[k] ??= gl.getUniformLocation(prog, k)) });

    // fixed seed: the same head of hair on every visit
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const data = new Float32Array(count * 5);
    for (let i = 0; i < count; i++) data.set([rnd(), rnd(), rnd(), rnd(), rnd()], i * 5);
    vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 1, gl.FLOAT, false, 20, 0); gl.vertexAttribDivisor(0, 1);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 20, 4); gl.vertexAttribDivisor(1, 1);

    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, NT, NV, 0, gl.RGBA, gl.FLOAT, bake());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }
  try { init(); } catch (e) { console.warn('Hair renderer unavailable:', e.message); return null; }
  canvas.addEventListener('webglcontextlost', e => e.preventDefault());
  canvas.addEventListener('webglcontextrestored', init);

  return {
    draw(s) {
      if (gl.isContextLost()) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog); gl.bindVertexArray(vao);
      gl.uniform2f(U.uRes, canvas.width, canvas.height);
      gl.uniform2f(U.uOff, s.ox, s.oy);
      gl.uniform2f(U.uMouse, s.mx, s.my);
      gl.uniform1f(U.uPush, s.push);
      gl.uniform1f(U.uScale, s.scale);
      gl.uniform1f(U.uTime, s.time);
      gl.uniform1f(U.uLen, s.len);
      gl.uniform1f(U.uWave, s.wave);
      gl.uniform1f(U.uBlow, s.blow);
      gl.uniform1f(U.uWidth, s.width);
      gl.uniform3fv(U.uBase, s.base);
      gl.uniform3fv(U.uHi, s.hi);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (SEG + 1) * 2, count);
    },
  };
}
