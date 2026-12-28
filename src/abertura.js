// Abertura: a tela é dividida entre os dois lados da temporada. O dedo arrasta a fronteira, e o lado que ganha toma a tela.
import * as THREE from 'three';
import { criarPessoa } from './pessoa.js';
import { criarPalco } from './palco.js';
import { TEMPORADA } from './temporada.js';
const { sin, cos, min, max, abs, PI, random } = Math, cl = (v, a, b) => min(b, max(a, v)), ap = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const FUNDO = /* glsl */`
precision highp float; varying vec2 v; uniform float t,lado,asp,golpe; uniform vec2 dedo; uniform float forca;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } return s; }
vec3 ceu(vec2 p){ vec2 s=vec2(-.10*asp,.27); vec2 d=p-s; float r=length(d),a=atan(d.y,d.x);
  vec3 c=mix(vec3(.98,.66,.42),vec3(.10,.30,.74),smoothstep(-.12,.56,p.y+.08*sin(p.x*3.))); c=mix(c,vec3(1.,.82,.50),exp(-r*4.2)*.85);
  float raio=pow(n(vec2(a*7.,t*.10))*.6+n(vec2(a*15.-3.,-t*.14))*.4,2.4); c+=vec3(.95,.72,.40)*raio*smoothstep(.95,.06,r)*.62;
  for(int i=0;i<4;i++){ float k=float(i); vec2 q=p*vec2(2.1,3.4)*(1.+k*.42)+vec2(t*(.020+.013*k),k*7.3); float f=fb(q+fb(q*1.6+t*.02)*.75), al=.20-k*.155; float m=smoothstep(.44,.66,f+(al-p.y)*1.05); float lz=smoothstep(.30,.85,fb(q+vec2(-.16,.24))); vec3 nv=mix(vec3(1.,.90,.76),mix(vec3(.62,.50,.78),vec3(.26,.24,.58),k*.33),lz); nv+=vec3(.42,.22,.02)*exp(-r*3.4); c=mix(c,nv,m*.96); }
  c+=vec3(1.,.90,.66)*exp(-r*r*70.)*.7; return c; }
vec3 inf(vec2 p){ vec2 q=p*vec2(2.1,1.5); float w=fb(q*1.3+vec2(0.,-t*.22)); float f=fb(q*1.7+vec2(w*1.5,-t*.55+w)); float alt=p.y+.5;
  float fo=smoothstep(.10,.95,f*1.35-alt*.78+.18); vec3 c=mix(vec3(.055,.012,.035),vec3(.30,.03,.05),smoothstep(1.05,.0,alt)); c+=vec3(.16,.02,.09)*fb(p*2.2+vec2(t*.03,-t*.06));
  // serra de pedra ao fundo
  for(int i=0;i<2;i++){ float k=float(i); float y=-.02-k*.17+.20*abs(fract(p.x*(1.7+k)+.2*k)-.5)+.13*n(vec2(p.x*(7.+k*5.),k*3.)); float m=smoothstep(.006,-.006,p.y-y); vec3 pe=mix(vec3(.13,.018,.03),vec3(.05,.008,.02),k); pe+=vec3(1.,.30,.06)*.30*smoothstep(.10,.0,abs(p.y-y))*(.4+.6*f); c=mix(c,pe,m); }
  c+=vec3(1.,.26,.04)*fo*1.05; c+=vec3(1.,.70,.22)*pow(fo,3.2)*.95; c+=vec3(1.,.93,.65)*pow(fo,8.)*.45; c+=vec3(.9,.20,.03)*exp(-alt*3.6)*.75; return c; }
void main(){ vec2 p=(v-.5)*vec2(asp,1.); vec2 k=p; p+= (dedo-p)*exp(-dot(p-dedo,p-dedo)*26.)*forca*.10;
  float b=v.x-(.5+lado*.62)+(v.y-.5)*.16+.030*sin(v.y*9.+t*1.3)+(fb(vec2(v.y*4.,t*.35))-.47)*.17; float m=smoothstep(-.003,.003,b);
  vec3 c=m<.001?ceu(p):m>.999?inf(p):mix(ceu(p),inf(p),m);
  float e=abs(b); vec3 fg=mix(vec3(1.,.95,.75),vec3(1.,.42,.10),smoothstep(-.03,.05,b)); c+=fg*exp(-e*48.)*1.25; c+=fg*exp(-e*9.)*.34; float rz=abs(b+ (fb(vec2(v.y*13.,t*2.4))-.47)*.11); c+=vec3(1.,.97,.9)*exp(-rz*190.)*.9;
  c+=mix(vec3(1.,.9,.6),vec3(1.,.35,.08),m)*exp(-dot(k-dedo,k-dedo)*30.)*forca*.55; c+=golpe*mix(vec3(1.,.95,.8),vec3(1.,.4,.1),step(0.,-lado))*.55;
  float base=smoothstep(.46,.04,v.y); c=mix(c,mix(vec3(.05,.05,.24),vec3(.10,.01,.03),m),base*.86); c*=1.-.30*smoothstep(.72,1.,v.y)*(1.-m); gl_FragColor=vec4(c,1.); }`;
export function criarAbertura() {
  const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, 1, .1, 60), U = { t: { value: 0 }, lado: { value: 0 }, asp: { value: .5 }, golpe: { value: 0 }, dedo: { value: new THREE.Vector2(9, 9) }, forca: { value: 0 } };
  const fundo = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: U, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,.999,1.); }', fragmentShader: FUNDO })); fundo.frustumCulled = false; fundo.renderOrder = -10; cena.add(fundo);
  const palco = criarPalco(), quem = TEMPORADA.lados.map((l, i) => { const g = new THREE.Group(), p = criarPessoa(2); p.vestir(l.pers); p.usar(l.esc); g.add(p.g, i ? palco.inferno : palco.ceu); cena.add(g); return { g, p, pulo: 0 }; });
  // penas caem, brasas sobem
  const NP = 46, NB = 70, mk = (n, brasa) => { const g = new THREE.InstancedBufferGeometry(); const q = new THREE.PlaneGeometry(1, 1); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv); const a = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) a[i] = random(); g.setAttribute('a', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: brasa ? THREE.AdditiveBlending : THREE.NormalBlending, side: THREE.DoubleSide, uniforms: { t: U.t, lado: U.lado, asp: U.asp }, vertexShader: `attribute vec4 a; uniform float t,lado,asp; varying vec2 v; varying float f; void main(){ v=uv; float z=mix(-3.,2.6,a.z); ${brasa
      ? 'float y=mod(a.y*9.+t*(.7+a.w*1.3),9.)-4.2; vec3 c=vec3((a.x-.5)*5.+sin(t*(1.+a.w*2.)+a.x*40.)*.25,y,z); float s=(.03+.07*a.w)*(1.-.35*sin(t*9.+a.x*60.)); vec2 q=position.xy*s; f=smoothstep(4.6,2.,y);'
      : 'float y=4.6-mod(a.y*9.+t*(.22+a.w*.34),9.); float g=sin(t*(.6+a.w)+a.x*30.)*1.1; vec3 c=vec3((a.x-.5)*5.+g*.35,y,z); vec2 q=position.xy*vec2(.12,.34)*(.7+a.w*.8); float e=g*.9+a.w*6.; q=mat2(cos(e),sin(e),-sin(e),cos(e))*q; q.x*=.45+.55*abs(cos(t*.8+a.x*20.)); f=1.;'}
      vec4 p=modelViewMatrix*vec4(c,1.); p.xy+=q; gl_Position=projectionMatrix*p; float X=gl_Position.x/gl_Position.w*.5+.5; float lim=.5+lado*.62; f*=${brasa ? 'smoothstep(lim-.02,lim+.12,X)' : 'smoothstep(lim+.02,lim-.12,X)'}; }`,
      fragmentShader: brasa ? 'varying vec2 v; varying float f; void main(){ float r=length(v-.5)*2.; float k=exp(-r*r*3.2)*f; gl_FragColor=vec4(mix(vec3(1.,.25,.03),vec3(1.,.85,.4),k)*k*1.5,k); }'
        : 'varying vec2 v; varying float f; void main(){ vec2 p=v*2.-1.; float w=.80*sqrt(max(0.,1.-p.y*p.y))*(.55+.45*smoothstep(-1.,.3,p.y)); float b=smoothstep(w,w-.16,abs(p.x+.18*p.y*p.y)); float r=.5+.5*sin((p.y*2.+abs(p.x)*1.4)*22.); vec3 c=mix(vec3(1.),vec3(.80,.82,.96),r*.35+.30*abs(p.x)); c=mix(c,vec3(1.,.90,.66),smoothstep(.09,.0,abs(p.x+.18*p.y*p.y))*.7); if(b*f<.03) discard; gl_FragColor=vec4(c,b*f*.96); }' })); m.frustumCulled = false; m.renderOrder = 20; cena.add(m); return m; };
  mk(NP, 0); mk(NB, 1);
  let alvo = 0, lado = 0, t = 0, dedo = 0, inc = 0, entra = 0;
  return {
    cena, cam, get lado() { return lado; }, get alvo() { return alvo; },
    vai(v) { if (abs(v) > .5 && abs(alvo) < .5 || v * alvo < 0) { U.golpe.value = 1; quem[v > 0 ? 1 : 0].pulo = 1; } alvo = v; }, arrasta(v) { alvo = cl(v, -1, 1); }, inclina(v) { inc = v; },
    toque(x, y, on) { U.dedo.value.set((x - .5) * U.asp.value, .5 - y); dedo = on; }, acorda() { entra = 0; }, tamanho(w, h) { cam.aspect = U.asp.value = w / h; },
    // lado: -1 é o anjo (esquerda), 1 é o demônio (direita)
    passo(dt, calmo) {
      t += dt; entra = min(1, entra + dt / 1.6); lado = ap(lado, alvo, 5.5, dt); U.t.value = t; U.lado.value = -lado; U.golpe.value *= Math.exp(-dt * 5); U.forca.value = ap(U.forca.value, dedo, 8, dt); const pe = cam.aspect < 1, K = pe ? .84 : .92, ab = 1.5 * K, e = 1 - (1 - entra) ** 3, a0 = abs(lado);
      quem.forEach((q, i) => { const s = i ? 1 : -1, g = cl(lado * s, -1, 1), v = max(0, g); q.pulo = max(0, q.pulo - dt * 1.4); const pu = sin(q.pulo * PI); q.g.position.set(s * (ab + max(0, -g) * 1.1 - v * ab), (1 - e) * (i ? -6 : 6), -max(0, -g) * 1.6 + v * .3); const k = K + v * (1.12 - K) - max(0, -g) * .08; q.g.scale.setScalar(k); q.g.rotation.y = (calmo ? 0 : sin(t * .5) * .03 * (.25 + a0 * .75) * s) + inc * .12;
        q.p.g.position.y = pu * .55 + (calmo ? 0 : sin(t * 1.5 + i * 1.7) * .045); q.p.g.rotation.set(0, PI - s * (.5 - v * .12) + pu * PI * 2 * s + (calmo ? 0 : sin(t * .7 + i) * .06), sin(t * 1.1 + i) * .04); q.p.passo(t, dt, { vel: .16 + pu * .5, festa: q.pulo > .05 }); q.p.sombra && (q.p.sombra.visible = false); });
      palco.passo(t, dt, lado); const a = abs(lado); cam.fov = pe ? 28 : 24; const as = cam.aspect, z0 = pe ? max(16.2, 2.34 / (.2493 * as)) : 15.5, z = pe ? z0 + (15.2 - z0) * a : z0 - a * 2, my = pe ? -.62 + (z0 - 15.4) * .10 : -.25; cam.position.set(inc * .8 + (calmo ? 0 : sin(t * .23) * .22), pe ? 2.2 - a * .1 : 2.2, z); cam.lookAt(0, my + ((pe ? -.35 : -.3) - my) * a, 0); cam.updateProjectionMatrix();
    },
  };
}
