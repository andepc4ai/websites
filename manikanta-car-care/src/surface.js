/* Road dust, bird marks, foam, rinse water and beads, computed on the car itself.
   Every material of the car gets this patch, so one set of numbers washes the whole car. */
import { Matrix4, Data3DTexture, RedFormat, LinearFilter, RepeatWrapping } from 'three';
// The noise is worked out once here and stored in a small 3D picture. Graphics cards read that far faster than they can work it out per pixel.
const S = 64, cells = new Uint8Array(S * S * S);
for (let z = 0, i = 0; z < S; z++) for (let y = 0; y < S; y++) for (let x = 0; x < S; x++, i++) { let h = Math.imul(Math.imul(x, 1597334673) ^ Math.imul(y, 3812015801) ^ Math.imul(z, 2798796415), 1597334673); h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; cells[i] = h >>> 24; }
const grain = new Data3DTexture(cells, S, S, S); grain.format = RedFormat; grain.minFilter = grain.magFilter = LinearFilter; grain.wrapS = grain.wrapT = grain.wrapR = RepeatWrapping; grain.unpackAlignment = 1; grain.needsUpdate = true;
// Where the visitor has washed by hand: a coarse 3D map around the car, in metres.
export const HAND = { n: [48, 36, 100], min: [-1.05, -.05, -2.25], size: [2.1, 1.7, 4.5] };
export const hand = new Data3DTexture(new Uint8Array(48 * 36 * 100), 48, 36, 100); hand.format = RedFormat; hand.minFilter = hand.magFilter = LinearFilter; hand.unpackAlignment = 1; hand.needsUpdate = true;
export const U = {
  uHand: { value: hand },
  uGrain: { value: grain },
  uInv: { value: new Matrix4() }, uTime: { value: 0 },
  uDirt: { value: 1 }, uWipe: { value: 3 }, uFoam: { value: 0 }, uWet: { value: 0 }, uIn: { value: 1 },
};
const NOISE = `
uniform highp sampler3D uGrain,uHand; uniform float uTime,uDirt,uWipe,uFoam,uWet,uIn; varying vec3 vCar;
float n3(vec3 p){ vec3 i=floor(p),f=p-i; f=f*f*(3.-2.*f); return textureLod(uGrain,(i+f+.5)/64.,0.).r; }
float fbm(vec3 p){ return n3(p)*.55+n3(p*2.13+7.)*.3+n3(p*4.7+3.)*.15; }
const mat3 TURN=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6);
float lather(vec3 p){ p=TURN*p; return n3(p*13.)*.056+n3(p.yzx*31.+5.)*.021+n3(p.zxy*78.+9.)*.006; }
float byHand(vec3 p){ return textureLod(uHand,(p-vec3(-1.05,-.05,-2.25))/vec3(2.1,1.7,4.5),0.).r; }
float washed(vec3 p,float n){ return max(smoothstep(-.10,.10,p.z-uWipe+(n-.5)*.42),smoothstep(.2,.55,byHand(p)*(.72+.56*n))); }`;

export function patch(mat, kind) { // kind: 'out' | 'glass' | 'in'
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    const inside = kind === 'in';
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform mat4 uInv;${NOISE}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vCar=(uInv*modelMatrix*vec4(transformed,1.)).xyz; vCar.y=abs(vCar.y);
        ${inside ? '' : `{ float n=fbm(vCar*2.2); float fo=smoothstep(.0,.5,uFoam*2.1-(1.5-vCar.y)*.55+(n-.5)*.9)*(1.-washed(vCar,n));
          float sc=length(modelMatrix[0].xyz); float thin=min(smoothstep(.31,.40,length(vec2(vCar.y-.33,abs(vCar.z-.02)-1.3))),1.-.8*smoothstep(1.7,1.8,vCar.z)*smoothstep(.72,.62,vCar.y)); fo*=mix(.08,1.,thin); transformed+=normalize(objectNormal)*fo*(.012+.05*n3(vCar*5.+vec3(0.,uTime*.2,0.))+.012*n3(vCar*17.))/sc; }`}`);
    let f = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform mat4 uInv;${NOISE}`);
    f = f.replace('#include <color_fragment>', `#include <color_fragment>
      vec3 P=vCar; float N=fbm(P*2.2), F=fbm(P*11.), G=n3(P*70.);
      float dust=0., foam=0., wet=0., bird=0.;
      ${inside ? `
        dust=clamp(uIn*(.26+(N-.42)*1.5+(F-.5)*.6+smoothstep(.7,.3,P.y)*.35),0.,.9);
      ` : `
        float cl=washed(P,N);
        if(uDirt*(1.-cl)>.001){
        float low=smoothstep(1.1,.2,P.y), flat_=smoothstep(.75,1.4,P.y);
        vec2 w=vec2(P.y-.33,abs(P.z-.02)-1.3); float arch=smoothstep(.82,.33,length(w));
        float run=n3(vec3(P.x*16.,P.y*1.3,P.z*16.))*smoothstep(1.1,.4,P.y);
        dust=clamp(uDirt*(.45+.24*low+.30*arch+.12*flat_+(N-.47)*.85+(F-.5)*.5+(run-.3)*.28+(G-.5)*.12),0.,.97)*(1.-cl);
        if(P.y>.78){ vec2 b1=P.xz-vec2(.30,1.42), b2=P.xz-vec2(-.34,-.1), b3=P.xz-vec2(-.42,1.12);
        float jag=(n3(P*26.)-.5)*.07;
        bird=uDirt*(1.-cl)*(1.-min(1.,smoothstep(.035,.05,length(b1*vec2(1.,.55))+jag)*smoothstep(.028,.04,length(b2*vec2(.6,1.))+jag)*smoothstep(.03,.045,length(b3)+jag))); } }
        foam=smoothstep(.06,.42,uFoam*2.1-(1.5-P.y)*.55+(N-.5)*.9)*(1.-cl);
        wet=max(max(cl*step(.01,uWet),uWet*.6)*uWet,byHand(P)*.95);
      `}
      vec3 mud=mix(vec3(.47,.345,.22),vec3(.25,.17,.10),clamp(F*1.3-.2,0.,1.))*(.85+.3*G);
      diffuseColor.rgb=mix(diffuseColor.rgb,mud,dust);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.86,.80)*(.8+.3*G),bird);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.90,.94,.97)*(.84+2.*lather(P)),foam);
      ${kind === 'glass' ? 'diffuseColor.a=max(diffuseColor.a,max(dust*.93,max(foam*.97,bird)));' : ''}`);
    f = f.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
      roughnessFactor=mix(roughnessFactor,.96,max(max(dust,foam),bird));`);
    f = f.replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
      metalnessFactor*=1.-max(max(dust,foam),bird);`);
    f = f.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { if(dust>.02){ vec3 q=P*24.; float c=n3(q); vec3 g=vec3(n3(q+vec3(.35,0.,0.))-c,n3(q+vec3(0.,.35,0.))-c,n3(q+vec3(0.,0.,.35))-c);
        normal=normalize(normal-g*dust*.35); }
        if(foam>.01){ float e=.006,l=lather(P); vec3 a=vec3(lather(P+vec3(e,0.,0.))-l,lather(P+vec3(0.,e,0.))-l,lather(P+vec3(0.,0.,e))-l)/e; normal=normalize(normal-(mat3(viewMatrix)*(transpose(mat3(uInv))*a))*foam*.42); }
        ${inside ? '' : `if(wet>.01){ vec3 q2=P*62.; float d=smoothstep(.68,.84,n3(q2)); vec3 k=vec3(smoothstep(.68,.84,n3(q2+vec3(.3,0.,0.)))-d,smoothstep(.68,.84,n3(q2+vec3(0.,.3,0.)))-d,smoothstep(.68,.84,n3(q2+vec3(0.,0.,.3)))-d);
        normal=normalize(normal-k*wet*.26); }`} }`);
    f = f.replace('#include <clearcoat_normal_fragment_maps>', `#include <clearcoat_normal_fragment_maps>
      #ifdef USE_CLEARCOAT
        clearcoatNormal=normal;
      #endif`);
    f = f.replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
      #ifdef USE_CLEARCOAT
        material.clearcoat*=1.-max(max(dust,foam),bird);
      #endif`);
    s.fragmentShader = f;
  };
  mat.customProgramCacheKey = () => 'wash-' + kind;
  return mat;
}
