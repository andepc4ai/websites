/* Silk and hand embroidery, drawn live on the GPU. Every stitch, bead, sequin
   and stone is its own small lit object, so gold catches the light as it moves.
   No libraries and no image files. */

export const COIL = 0, THREAD = 1, PEARL = 2, SEQUIN = 3, STONE = 4, NEEDLE = 5;
export const GOLD = [.93, .66, .22], IVORY = [.97, .93, .88];

const LIGHT = `
uniform vec3 uLight; // x, y in canvas pixels, z = height
vec3 toLight(vec2 p){ return normalize(vec3(uLight.xy-p, uLight.z)); }
float spec(vec3 n, vec3 l, float k){ return pow(max(dot(n, normalize(l+vec3(0.,0.,1.))),0.),k); }
float hash(vec2 p){ uvec2 q=uvec2(ivec2(floor(p+.5)))*uvec2(1597334673u,3812015801u); uint h=(q.x^q.y)*1597334673u; h^=h>>15; h*=2246822519u; h^=h>>13; return float(h>>8)/16777216.; } // whole numbers only: identical on every GPU
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }`;

/* ---- cloth ---- */
const CLOTH_VS = `#version 300 es
void main(){ vec2 p=vec2((gl_VertexID<<1)&2, gl_VertexID&2); gl_Position=vec4(p*2.-1.,0.,1.); }`;
const CLOTH_FS = `#version 300 es
precision highp float;
uniform vec2 uRes, uOff; uniform float uScale, uDpr, uTime; uniform vec3 uSilk, uGold;
uniform sampler2D uShape; uniform bool uCut; uniform vec2 uSize;
out vec4 o;
${LIGHT}
float folds(vec2 p){
  // long, slow drapes running diagonally, as when silk is spread on a frame
  vec2 q=mat2(.86,-.5,.5,.86)*p;
  float w=noise(q*vec2(.0016,.0011)+3.)*2.6;
  float a=sin(q.x*.0085+w*2.4+sin(q.y*.0021+uTime*.05)*1.1);
  float b=noise(vec2(q.x*.011+w,q.y*.0017)+9.);
  return a*13.+b*26.;
}
vec3 silk(vec2 p, vec3 n, vec3 base, float zari){
  vec3 l=toLight(p*uScale+uOff);
  // weave: warp and weft pick up light in different directions
  vec2 c=p*uScale/uDpr; float wx=sin(c.x*2.9+sin(c.y*.7)), wy=sin(c.y*2.9+sin(c.x*.5));
  n=normalize(n+vec3(wx*.018,wy*.024,0.));
  float d=max(dot(n,l),0.);
  vec3 h=normalize(l+vec3(0.,0.,1.));
  float th=dot(h,normalize(vec3(.35,.94,0.)-n*dot(n,vec3(.35,.94,0.))));
  float sheen=pow(max(0.,1.-th*th),18.)*pow(max(dot(n,h),0.),7.);
  float slub=.93+.14*noise(vec2(c.x*.35,c.y*.02))*noise(vec2(c.x*.02,c.y*.5));
  vec3 col=base*(.16+.92*d)*slub;
  col+=mix(base,vec3(1.,.82,.86),.32)*sheen*.62;
  // woven zari border
  float z=.55+.45*sin(c.y*3.3)*sin(c.x*1.7);
  vec3 g=uGold*(.42+.85*d)*(.7+.5*z)+vec3(1.,.86,.55)*spec(n,l,22.)*.55;
  return mix(col,g,zari);
}
void main(){
  vec2 f=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y), p=(f-uOff)/uScale;
  if(!uCut){
    float e=3.; float h=folds(p);
    vec3 n=normalize(vec3(h-folds(p+vec2(e,0.)),h-folds(p+vec2(0.,e)),e*1.5));
    o=vec4(silk(p,n,uSilk,0.),1.); return;
  }
  vec2 u=p/uSize, t=1./vec2(textureSize(uShape,0));
  #define S(v) texture(uShape,v)
  vec4 s=(any(lessThan(u,vec2(0.)))||any(greaterThan(u,vec2(1.))))?vec4(0.):S(u);
  // r back panel, g inside of the front, b zari band, a soft height
  float aa=fwidth(s.r)+.02;
  float back=smoothstep(.5-aa,.5+aa,s.r), inner=smoothstep(.45,.55,s.g);
  vec2 g=vec2(S(u+vec2(t.x*2.,0.)).a-S(u-vec2(t.x*2.,0.)).a, S(u+vec2(0.,t.y*2.)).a-S(u-vec2(0.,t.y*2.)).a);
  float e=2.;
  #define W(v) (noise((v)*vec2(.012,.02)+4.)*15.+noise(mat2(.8,.6,-.6,.8)*(v)*vec2(.035,.006))*9.)
  float w=W(p); vec2 wr=vec2(w-W(p+vec2(e,0.)),w-W(p+vec2(0.,e)));
  vec3 n=normalize(vec3(-g*7.5+wr*.42,1.));
  vec3 cb=silk(p,n,uSilk,smoothstep(.4,.6,s.b)*back);
  vec3 ci=silk(p,normalize(vec3(wr*.3,1.)),uSilk*.42,0.)*.62;
  // shade cast by the back panel on the inside, and by the blouse on the table
  float edge=S(u-vec2(.008,.014)).a; ci*=.55+.45*(1.-smoothstep(.2,.8,edge));
  float sh=smoothstep(.02,.75,S(clamp(u-vec2(.012,.03),0.,1.)).a)*.36;
  float body=max(back,inner);
  vec3 c=mix(ci,cb,back);
  o=vec4(c*body, body+(1.-body)*sh);
  o.rgb+=(1.-body)*sh*vec3(.12,.08,.16);
}`;

/* ---- stitches ---- */
const ST_VS = `#version 300 es
layout(location=0) in vec4 aA; // x y angle type
layout(location=1) in vec4 aB; // half length, half width, order, random
layout(location=2) in vec3 aC;
uniform vec2 uRes, uOff; uniform float uScale, uProg, uCount; uniform bool uShadow;
out vec2 vQ; out vec2 vP; out vec3 vC; flat out vec4 vI; flat out vec2 vR;
void main(){
  vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;
  float born=clamp((uProg-aB.z)*uCount*.12,0.,1.);
  vec2 half_=vec2(aB.x+aB.y,aB.y)*1.14+(uShadow?aB.y*.7:0.);
  vec2 q=k*half_; float c=cos(aA.z), s=sin(aA.z);
  float grow=aA.w==5.?1.:born;
  vec2 w=aA.xy+mat2(c,s,-s,c)*(q*vec2(grow,1.));
  if(uShadow) w+=vec2(.55,1.)*aB.y*(aA.w==5.?5.:.95);
  vec2 px=uOff+w*uScale;
  if(born<=0.) px=vec2(-99.);
  gl_Position=vec4(px/uRes*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
  vQ=q; vP=px; vC=aC; vI=vec4(aB.x,aB.y,aA.w,aB.w); vR=vec2(c,s);
}`;
const ST_FS = `#version 300 es
precision highp float;
in vec2 vQ; in vec2 vP; in vec3 vC; flat in vec4 vI; flat in vec2 vR;
uniform bool uShadow; out vec4 o;
${LIGHT}
vec3 metal(vec3 n, vec3 l, vec3 c){
  float d=max(dot(n,l),0.);
  vec3 r=reflect(vec3(0.,0.,-1.),n);
  // what polished metal would reflect: a window above, a warm room below
  float win=smoothstep(.25,.62,-r.y)*smoothstep(1.,.7,-r.y)*.75;
  float room=smoothstep(.1,.8,r.y)*.22;
  return c*(.20+.74*d*d)+c*win*.8+c*vec3(1.,.6,.4)*room+vec3(1.,.92,.72)*(spec(n,l,60.)*1.15+spec(n,l,14.)*.2);
}
void main(){
  float len=vI.x, wid=vI.y; int ty=int(vI.z+.5);
  vec2 e; float r;
  e=vec2(vQ.x-clamp(vQ.x,-len,len),vQ.y)/wid;
  if(ty==4) e=vec2(vQ.x/(len+wid),vQ.y/wid);
  if(ty==5) e=vec2(0.,vQ.y/(wid*smoothstep(-len*1.02,len*.2,vQ.x)+.001));
  r=length(e);
  if(uShadow){ float a=(1.-smoothstep(.45,1.7,r))*.42; o=vec4(0.,0.,0.,a); return; }
  float aa=fwidth(r); float a=1.-smoothstep(1.-aa,1.+aa*.4,r);
  if(a<=0.) discard;
  vec3 n=vec3(e,sqrt(max(0.,1.-min(r*r,1.)))); vec3 l=toLight(vP), c;
  mat2 R=mat2(vR.x,vR.y,-vR.y,vR.x);
  if(ty==0){ // zardosi: a fine wire wound like a spring
    float ph=vQ.x/wid*3.1+e.y*1.3; n.x+=cos(ph)*.75; n=normalize(n); n.xy=R*n.xy;
    c=metal(n,l,vC)*(.55+.45*smoothstep(-1.,.2,sin(ph+1.57)));
  } else if(ty==1){ // silk floss
    n.y+=sin(e.y*8.+vI.w*6.)*.32; n=normalize(n); vec3 t=vec3(R*vec2(1.,0.),0.); n.xy=R*n.xy;
    vec3 h=normalize(l+vec3(0.,0.,1.)); float th=dot(t,h);
    c=vC*(.2+.85*max(dot(n,l),0.))+mix(vC,vec3(1.),.45)*pow(max(0.,1.-th*th),24.)*max(n.z,0.)*.42;
  } else if(ty==2){ // pearl
    n.xy=R*n.xy; float d=max(dot(n,l),0.);
    c=vC*(.30+.66*d)+vec3(.10,.03,.08)*(1.-n.z)+vec3(1.)*spec(n,l,90.)*.95+vec3(.9,.95,1.)*pow(1.-n.z,3.)*.12;
  } else if(ty==3){ // sequin
    float an=vI.w*6.283; n=normalize(vec3(cos(an)*.2+e.x*.3,sin(an)*.2+e.y*.3,1.));
    c=metal(n,l,vC)*(r<.2?.18:1.); c+=vC*spec(n,l,240.)*2.2;
  } else if(ty==4){ // kundan stone in a gold setting
    float rim=smoothstep(.74,.80,r);
    vec3 m=normalize(vec3(e*(r>.9?1.1:-.5),.55)); m.xy=R*m.xy;
    vec3 s=normalize(vec3(e*.75,1.)); s.xy=R*s.xy;
    vec3 fl=normalize(vec3(floor(e*2.2+.5)*.42,1.));
    float back=pow(max(dot(normalize(vec3(-l.xy*.8,1.)),fl),0.),10.);
    vec3 st=vC*(.16+.5*max(dot(s,l),0.))+vC*back*.9+vec3(1.)*spec(s,l,130.);
    c=mix(st,metal(m,l,vec3(.93,.66,.22)),rim);
  } else { // steel needle
    n=normalize(vec3(0.,e.y,sqrt(max(0.,1.-e.y*e.y)))); n.xy=R*n.xy;
    c=metal(n,l,vec3(.78,.80,.86));
    if(abs(vQ.x-len*.86)<wid*2.4&&abs(vQ.y)<wid*.34) c*=.12;
  }
  o=vec4(c*a,a);
}`;

export class Zari {
  constructor(canvas) {
    const gl = this.gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true });
    if (!gl) throw new Error('WebGL2 not available');
    this.canvas = canvas; this.stitches = []; this.count = 0; this.size = [1, 1]; this.cut = false;
    this.setup();
    canvas.addEventListener('webglcontextlost', e => e.preventDefault());
    canvas.addEventListener('webglcontextrestored', () => { this.setup(); this.upload(); if (this.shapeData) this.shape(...this.shapeData); this.onrestore?.(); });
  }
  setup() {
    const gl = this.gl;
    const prog = (v, f) => {
      const p = gl.createProgram();
      for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
        const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h);
        if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h));
        gl.attachShader(p, h);
      }
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      return { p, u: new Proxy({}, { get: (o, k) => (o[k] ??= gl.getUniformLocation(p, k)) }) };
    };
    this.cloth = prog(CLOTH_VS, CLOTH_FS); this.st = prog(ST_VS, ST_FS);
    this.empty = gl.createVertexArray(); this.vao = gl.createVertexArray(); this.buf = gl.createBuffer();
    gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    [[4, 0], [4, 16], [3, 32]].forEach(([n, off], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 44, off); gl.vertexAttribDivisor(i, 1); });
    this.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, 1, 1, 0, gl.RGBA, gl.FLOAT, new Float32Array(4));
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }
  /* data: rgba floats, w x h, covering `size` design units */
  shape(data, w, h, size) {
    const gl = this.gl; this.shapeData = [data, w, h, size]; this.size = size; this.cut = true;
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.FLOAT, data);
  }
  embroider(list) { this.stitches = list; this.upload(); }
  upload() {
    const gl = this.gl, L = this.stitches, n = L.length, d = new Float32Array((n + 1) * 11);
    L.forEach((s, i) => d.set([s.x, s.y, s.a, s.t, s.l, s.w, i / n, Math.abs(Math.sin(i * 91.7) * 437.5) % 1, ...s.c], i * 11));
    this.data = d; this.count = n;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW);
  }
  draw({ scale, ox, oy, silk, prog = 1, light, time = 0, dpr = 1, needle = 0 }) {
    const gl = this.gl, { canvas: c, cloth, st } = this;
    if (gl.isContextLost()) return;
    gl.viewport(0, 0, c.width, c.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const common = u => { gl.uniform2f(u.uRes, c.width, c.height); gl.uniform2f(u.uOff, ox, oy); gl.uniform1f(u.uScale, scale); gl.uniform3f(u.uLight, ...light); };
    gl.useProgram(cloth.p); gl.bindVertexArray(this.empty); common(cloth.u); gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.uniform1f(cloth.u.uDpr, dpr); gl.uniform1f(cloth.u.uTime, time); gl.uniform3f(cloth.u.uSilk, ...silk); gl.uniform3f(cloth.u.uGold, ...GOLD);
    gl.uniform1i(cloth.u.uCut, this.cut ? 1 : 0); gl.uniform2f(cloth.u.uSize, ...this.size);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    let n = Math.min(this.count, Math.ceil(prog * this.count) + 1);
    if (!n) return;
    gl.useProgram(st.p); gl.bindVertexArray(this.vao); common(st.u);
    gl.uniform1f(st.u.uProg, prog >= 1 ? 2 : prog); gl.uniform1f(st.u.uCount, this.count);
    if (needle && prog < 1) { // the needle rides at the newest stitch
      const s = this.stitches[Math.min(this.count - 1, Math.floor(prog * this.count))], dip = Math.abs(Math.sin(time * 16)) * 9, A = -.92, len = needle;
      gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
      gl.bufferSubData(gl.ARRAY_BUFFER, this.count * 44, new Float32Array([s.x + Math.cos(A) * (len + dip), s.y + Math.sin(A) * (len + dip), A, NEEDLE, len, len * .026, -1, 0, 1, 1, 1]));
    }
    for (const shadow of [1, 0]) {
      gl.uniform1i(st.u.uShadow, shadow);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
      if (needle && prog < 1) { // drawn last, on top
        [[4, 0], [4, 16], [3, 32]].forEach(([k, off], i) => gl.vertexAttribPointer(i, k, gl.FLOAT, false, 44, off + this.count * 44));
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 1);
        [[4, 0], [4, 16], [3, 32]].forEach(([k, off], i) => gl.vertexAttribPointer(i, k, gl.FLOAT, false, 44, off));
      }
    }
  }
}
