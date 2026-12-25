import * as THREE from 'three';
import { UTIL, DOBRA } from './glsl.js';
import { malhaMorfa, malhaArco } from './formas.js';
const FRAG = UTIL + /* glsl */`
uniform vec3 uHoriz,uMeio,uLuz,uCorA,uCorB; uniform float uM,uOuro; varying vec3 vN,vW; varying float vA,vD,vR; varying float vX;
void main(){ vec3 N=normalize(vN),V=normalize(cameraPosition-vW); if(dot(N,V)<0.)N=-N; vec3 c=mix(uCorA,uCorB,uM); c=pow(c,vec3(1.08))*(.82+.36*vR); float l=.5+.5*dot(N,normalize(vec3(-.45,.75,.35)));
  float rim=pow(1.-max(dot(N,V),0.),2.6);
  if(uOuro>.5){ float s=pow(max(dot(reflect(-V,N),normalize(vec3(-.3,.7,.6))),0.),12.); c=c*(.55+.7*l)+vec3(1.,.9,.6)*s*.9+vec3(1.,.7,.2)*rim*.5; }
  else { c*=mix(uMeio*.55,uLuz,l*l)*1.35; c+=mix(uHoriz,uLuz,.5)*rim*.62; c*=mix(.62,1.,smoothstep(-.2,1.1,vA)); }
  float ir=sin(uM*3.14159); c=mix(c,.55+.45*cos(vec3(0.,2.1,4.2)+vA*1.3+vX*2.+uTempo*1.5),ir*.55);
  float f=1.-exp(-pow(max(vD,0.)*.0078,2.)); if(uOuro>.5)f*=.55; c=mix(c,uHoriz,f*.97); gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
}`;
export function lote(U, a, b, corA, corB, itens, { ouro = 0, giro = 0, boia = 0, corre = 0 } = {}) {
  const g = malhaMorfa(a, b), n = itens.length, P = new Float32Array(n * 4), E = new Float32Array(n * 4);
  itens.forEach((o, i) => { P.set([o.u, o.h || 0, o.s, o.r ?? Math.random() * 6.28], i * 4); E.set([o.e || 1, o.ey || o.e || 1, Math.random(), o.on ?? 1], i * 4); });
  const ai = new THREE.InstancedBufferAttribute(P, 4), ae = new THREE.InstancedBufferAttribute(E, 4); g.setAttribute('iP', ai); g.setAttribute('iE', ae); g.instanceCount = n;
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...U, uCorA: { value: new THREE.Color(corA) }, uCorB: { value: new THREE.Color(corB) }, uM: { value: 0 }, uOuro: { value: ouro }, uGiro: { value: giro }, uBoia: { value: boia }, uCorre: { value: corre } },
    vertexShader: UTIL + DOBRA + /* glsl */`
    attribute vec3 pos2,nor2; attribute vec4 iP,iE; uniform float uM,uGiro,uBoia,uCorre; varying vec3 vN,vW; varying float vA,vD,vR,vX;
    void main(){ float k=sin(uM*3.14159); vec3 p=mix(position,pos2,uM), n=normalize(mix(normal,nor2,uM)); vA=p.y; vX=p.x; vR=iE.z;
      p.x*=1.+.35*k*sin(p.y*4.+uTempo*5.); p*=vec3(iE.x,iE.y,iE.x)*(1.+.35*k)*iE.w;
      float a=iP.w+uGiro*uTempo+k*3.; float c=cos(a),s=sin(a); p.xz=mat2(c,s,-s,c)*p.xz; n.xz=mat2(c,s,-s,c)*n.xz;
      float h=iP.y+uBoia*sin(uTempo*1.3+iE.z*6.3); if(uK>.0004) h=min(h,1.55/uK);
      float d=iP.z-uS+p.z+uCorre*(sin(uTempo*.22+iE.z*6.3)*16.); float u=iP.x+p.x; vD=d; float g=angulo(iP.x); 
      vN=vec3(n.x*cos(g)-n.y*sin(g),n.x*sin(g)+n.y*cos(g),-n.z); vec3 w=dobra(vec3(u,h+p.y,d)); vW=w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
    fragmentShader: FRAG });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.userData = { P: ai, E: ae, m: m.uniforms.uM }; return o;
}
export function arcos(U, A, B, ss) {
  const g = malhaArco(); g.setAttribute('iS', new THREE.InstancedBufferAttribute(new Float32Array(ss), 1)); g.instanceCount = ss.length;
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...U, uCorA: { value: new THREE.Color(A.arcoCor) }, uCorB: { value: new THREE.Color(B.arcoCor) }, uM: { value: 0 }, uOuro: { value: 0 }, uExp: { value: new THREE.Vector2(A.arco, B.arco) } },
    vertexShader: UTIL + DOBRA + /* glsl */`
    attribute float iS; uniform float uM; uniform vec2 uExp; varying vec3 vN,vW; varying float vA,vD,vR,vX;
    void main(){ float k=sin(uM*3.14159),tub=smoothstep(.045,.09,uK),e=2./mix(uExp.x,uExp.y,uM); float t=3.14159*position.x,c=cos(t),s=sin(t);
      float u=sign(c)*pow(abs(c)+1e-4,e)*9.2,h=pow(abs(s)+1e-4,e)*8.4-.3; vec2 n=normalize(vec2(c,s+.2)); float r=.26+.12*sin(position.x*40.+iS)*k+tub*.12;
      u=mix(u,-(position.x*2.-1.)*-3.14159/max(uK,.05),tub); h=mix(h,.15,tub); n=normalize(mix(n,vec2(0.,1.),tub));
      float f=6.28318*position.y; vec3 p=vec3(u+n.x*cos(f)*r,h+n.y*cos(f)*r,iS-uS+sin(f)*r); vA=h; vX=u*.3; vR=.5; vD=p.z; float g=angulo(u); vec3 q=vec3(n*cos(f),sin(f)); vN=vec3(q.x*cos(g)-q.y*sin(g),q.x*sin(g)+q.y*cos(g),-q.z);
      vec3 w=dobra(p); vW=w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`, fragmentShader: FRAG });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.userData = { m: m.uniforms.uM }; return o;
}
// Poeira do mundo: passa rápido e dá velocidade.
export function criarPo(U, n) {
  const p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() * 2 - 1); p[i * 3 + 1] = Math.random(); p[i * 3 + 2] = Math.random() * 110; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: UTIL + DOBRA + `uniform float uPx; varying float vF; void main(){ float d=mod(position.z-uS,110.)-6.; float R=uK>.02?.85/uK:16.; vec3 w=dobra(vec3((position.x*24.)*(uK>.02?.0:1.)+(uK>.02?position.x*2.9/uK:0.),.4+position.y*R+sin(uTempo+position.x*30.)*.4,d)); vec4 v=viewMatrix*vec4(w,1.); gl_Position=projectionMatrix*v; vF=smoothstep(104.,60.,d)*smoothstep(-6.,2.,d); gl_PointSize=uPx*(26.+30.*fract(position.x*91.))/max(-v.z,1.); }`,
    fragmentShader: `uniform vec3 uPo; varying float vF; void main(){ float r=length(gl_PointCoord-.5); gl_FragColor=vec4(uPo,smoothstep(.5,.05,r)*.55*vF); }` });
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
