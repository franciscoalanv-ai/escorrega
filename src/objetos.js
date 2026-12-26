import * as THREE from 'three';
import { UTIL, DOBRA, RELEVO } from './glsl.js';
import { malhaPar } from './moldes.js';
import { malhaArco } from './formas.js';
const COMUM = `uniform vec3 uHoriz,uMeio,uLuz; uniform float uNoite;`;
const PINTA = /* glsl */`
vec3 pinta(vec3 c,vec3 N,vec3 V,float brilho,float alt,float d){ if(dot(N,V)<0.)N=-N; float l=.5+.5*dot(N,normalize(vec3(-.45,.75,.45))); float rim=pow(1.-max(dot(N,V),0.),3.);
  vec3 q=c*mix(mix(uMeio,vec3(.6),.35)*.75,uLuz*1.12,smoothstep(.1,.95,l))*mix(1.15,.95,uNoite); q+=mix(uHoriz,uLuz,.5)*rim*.30; q*=mix(.70,1.,smoothstep(-.1,.9,alt)); q=mix(q,c*1.25+.06,brilho*mix(.65,1.,uNoite));
  float f=1.-exp(-pow(max(d,0.)*.0075,2.)); return mix(q,uHoriz,f*.96*(1.-brilho*uNoite*.45)); }`;
export function lote(U, a, b, itens, { ouro = 0, giro = 0, boia = 0, corre = 0, fixo = 0, chao = 0 } = {}) {
  const g = malhaPar(a, b), n = itens.length, P = new Float32Array(n * 4), E = new Float32Array(n * 4);
  itens.forEach((o, i) => { P.set([o.u, o.h || 0, o.s, o.r ?? Math.random() * 6.28], i * 4); E.set([o.e || 1, o.ey || o.e || 1, o.c ?? Math.random(), o.on ?? 1], i * 4); });
  const ai = new THREE.InstancedBufferAttribute(P, 4), ae = new THREE.InstancedBufferAttribute(E, 4); g.setAttribute('iP', ai); g.setAttribute('iE', ae); g.instanceCount = n;
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...U, uM: { value: 1 }, uOuro: { value: ouro }, uGiro: { value: giro }, uBoia: { value: boia }, uCorre: { value: corre }, uChao: { value: chao } },
    vertexShader: UTIL + DOBRA + RELEVO + /* glsl */`
    attribute vec3 pos2,nor2; attribute vec4 iP,iE,cA,cB; attribute vec2 aF; uniform float uM,uGiro,uBoia,uCorre,uFrente,uChao; varying vec3 vN,vW; varying vec4 vC; varying float vA,vD,vF,vK;
    vec3 tinta(vec4 c){ if(c.a>-.5) return c.rgb; vec3 t=.5+.42*cos(6.28318*(iE.z*1.7+vec3(0.,.35,.62))); return mix(c.rgb,pow(t,vec3(1.6)),.5); }
    void main(){ float m=uM<0.?smoothstep(uFrente-8.-iE.z*16.,uFrente+22.-iE.z*16.,iP.z-uS):uM; float k=sin(m*3.14159); vec3 p=mix(position,pos2,m), n=normalize(mix(normal,nor2,m)+1e-5); vC=vec4(mix(tinta(cA),tinta(cB),m),max(mix(cA.a,cB.a,m),0.)); vF=mix(aF.x,aF.y,m); vK=k;
      p.x*=1.+.22*k*sin(p.y*3.+uTempo*4.); p*=vec3(iE.x,iE.y,iE.x)*(1.+.18*k)*iE.w; float a=iP.w+uGiro*uTempo+k*1.2; float c=cos(a),s=sin(a); p.xz=mat2(c,s,-s,c)*p.xz; n.xz=mat2(c,s,-s,c)*n.xz; vA=p.y;
      float h=iP.y+uBoia*sin(uTempo*1.3+iE.z*6.3)+uChao*relevo(iP.x,iP.z); if(uK>.0004) h=min(h,1.55/uK);
      float d=iP.z-uS-p.z+uCorre*(sin(uTempo*.22+iE.z*6.3)*16.); float u=iP.x+p.x; vD=d; float g=angulo(iP.x);
      vN=vec3(n.x*cos(g)-n.y*sin(g),n.x*sin(g)+n.y*cos(g),n.z); vec3 w=dobra(vec3(u,h+p.y,d)); vW=w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
    fragmentShader: UTIL + COMUM + PINTA + /* glsl */`uniform float uOuro; varying vec3 vN,vW; varying vec4 vC; varying float vA,vD,vF,vK;
    void main(){ vec3 V=normalize(cameraPosition-vW),N=vF>.5?normalize(cross(dFdx(vW),dFdy(vW))):normalize(vN); if(dot(N,V)<0.)N=-N; vec3 c;
      if(uOuro>.5){ float l=.5+.5*dot(N,normalize(vec3(-.45,.75,.35))); float s=pow(max(dot(reflect(-V,N),normalize(vec3(-.3,.7,.6))),0.),10.); c=vC.rgb*(.62+.65*l)+vec3(1.,.9,.6)*s*.9; float f=1.-exp(-pow(max(vD,0.)*.0075,2.)); c=mix(c,uHoriz,f*.5); }
      else c=pinta(vC.rgb,N,V,vC.a,vA,vD); c=mix(c,mix(uLuz,vec3(1.),.4),vK*.38); gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.userData = { P: ai, E: ae, m: m.uniforms.uM, fixo }; return o;
}
export function arcos(U, cor, ss) { // anéis nos tubos
  const g = malhaArco(); g.setAttribute('iS', new THREE.InstancedBufferAttribute(new Float32Array(ss), 1)); g.instanceCount = ss.length;
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...U, uCor: { value: new THREE.Color(cor) }, uM: { value: 1 } },
    vertexShader: UTIL + DOBRA + /* glsl */`attribute float iS; varying vec3 vN,vW; varying float vD; void main(){ float ab=smoothstep(.05,.095,uK); float u=(position.x*2.-1.)*3.14159/max(uK,.05); float f=6.28318*position.y; float r=.32*ab; vec3 p=vec3(u,.12+cos(f)*r-(1.-ab)*3.,iS-uS+sin(f)*r); vD=p.z; float g=angulo(u); vec3 q=vec3(0.,cos(f),sin(f)); vN=vec3(-q.y*sin(g),q.y*cos(g),-q.z); vec3 w=dobra(p); vW=w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
    fragmentShader: UTIL + COMUM + PINTA + `uniform vec3 uCor; varying vec3 vN,vW; varying float vD; void main(){ vec3 V=normalize(cameraPosition-vW); gl_FragColor=vec4(pinta(uCor,normalize(vN),V,0.,1.,vD),1.);
    #include <colorspace_fragment>
    }` }); const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.userData = { m: m.uniforms.uM, fixo: 1 }; return o;
}
// Chuva e neve
export function criarClima(U) {
  const n = 420, p = new Float32Array(n * 6), l = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const a = [Math.random() * 2 - 1, Math.random(), Math.random() * 60]; p.set([...a, ...a], i * 6); l[i * 2 + 1] = 1; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('l', new THREE.BufferAttribute(l, 1));
  const m = new THREE.ShaderMaterial({ uniforms: { ...U, uChuva: { value: 0 } }, transparent: true, depthWrite: false, vertexShader: UTIL + DOBRA + `attribute float l; varying float a; void main(){ float d=mod(position.z-uS*1.0,60.)-7.; float h=mod(position.y*18.-uTempo*26.,18.)+l*1.1; vec4 v=viewMatrix*vec4(dobra(vec3(position.x*20.+l*.12,h,d+l*.5)),1.); a=.55*smoothstep(52.,20.,d); gl_Position=projectionMatrix*v; }`, fragmentShader: `uniform float uChuva; varying float a; void main(){ gl_FragColor=vec4(.78,.84,1.,a*uChuva); }` });
  const o = new THREE.LineSegments(g, m); o.frustumCulled = false; o.visible = false; return { o, passo(v) { o.visible = v > .02; m.uniforms.uChuva.value = v; } };
}
// Poeira do mundo: passa rápido e dá velocidade.
export function criarPo(U, n) {
  const p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() * 2 - 1); p[i * 3 + 1] = Math.random(); p[i * 3 + 2] = Math.random() * 110; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: UTIL + DOBRA + `uniform float uPx,uNeve; varying float vF; void main(){ float d=mod(position.z-uS,110.)-6.; float R=uK>.02?.85/uK:16.; vec3 w=dobra(vec3((position.x*24.)*(uK>.02?.0:1.)+(uK>.02?position.x*2.9/uK:0.),.4+position.y*R+sin(uTempo+position.x*30.)*.4-uNeve*mod(uTempo*2.4,1.)*0.,d)); vec4 v=viewMatrix*vec4(w,1.); gl_Position=projectionMatrix*v; vF=smoothstep(104.,60.,d)*smoothstep(-6.,2.,d); gl_PointSize=uPx*(24.+28.*fract(position.x*91.))*(1.+uNeve*2.6)/max(-v.z,1.); }`,
    fragmentShader: `uniform vec3 uPo; varying float vF; void main(){ float r=length(gl_PointCoord-.5); gl_FragColor=vec4(uPo,smoothstep(.5,.05,r)*.5*vF); }` });
  const o = new THREE.Points(g, m); o.frustumCulled = false; return o;
}
export function criarGotas(U, n = 260) {
  const p = new Float32Array(n * 3), v = new Float32Array(n * 3), c = new Float32Array(n * 4), vida = new Float32Array(n); let k = 0;
  const g = new THREE.BufferGeometry(), ap = new THREE.BufferAttribute(p, 3), ac = new THREE.BufferAttribute(c, 4); g.setAttribute('position', ap); g.setAttribute('cor', ac);
  const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
    vertexShader: UTIL + DOBRA + `attribute vec4 cor; uniform float uPx; varying vec4 vC; void main(){ vec4 q=viewMatrix*vec4(dobra(vec3(position.x,position.y,position.z-uS)),1.); gl_Position=projectionMatrix*q; vC=cor; gl_PointSize=uPx*cor.a*62./max(-q.z,.6); }`,
    fragmentShader: `varying vec4 vC; void main(){ float r=length(gl_PointCoord-.5); if(r>.5||vC.a<.02) discard; gl_FragColor=vec4(vC.rgb,smoothstep(.5,.2,r)*min(vC.a*1.4,.85)); 
    #include <colorspace_fragment>
    }` });
  const o = new THREE.Points(g, m); o.frustumCulled = false;
  return { o, solta(u, h, s, vu, vh, vs, cor, t = .7) { const i = k = (k + 1) % n; p.set([u, h, s], i * 3); v.set([vu, vh, vs], i * 3); c.set([cor.r, cor.g, cor.b, 1], i * 4); vida[i] = t; },
    passo(dt) { for (let i = 0; i < n; i++) if (vida[i] > 0) { vida[i] -= dt; v[i * 3 + 1] -= 13 * dt; for (let j = 0; j < 3; j++) p[i * 3 + j] += v[i * 3 + j] * dt; if (p[i * 3 + 1] < .04) { p[i * 3 + 1] = .04; v[i * 3 + 1] *= -.3; } c[i * 4 + 3] = Math.max(0, Math.min(1, vida[i] * 1.8)); } ap.needsUpdate = ac.needsUpdate = true; },
    limpa() { vida.fill(0); for (let i = 0; i < n; i++) c[i * 4 + 3] = 0; } };
}
