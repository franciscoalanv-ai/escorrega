// O que passa lá fora enquanto se desce: baleia, trem, dragão, cometa. Nunca em cima da pista.
// Um acontecimento é um desenho só, com ossos: cada vértice sabe de que osso é, e quem anda são os ossos.
// Tudo é medido no sistema da pista (u: lado, h: altura, d: distância à frente) e dobrado a cada quadro.
import * as THREE from 'three';
import { UTIL, CEU_COR, AMBIENTE } from './glsl.js';
import { grade, tubo, sua } from './pessoa.js';
import { EVENTOS } from './passeio_modelos.js';
import { LUGARES } from './passeio_lugares.js';
export const PASSEIOS = LUGARES;
const { sin, cos, PI, min, max, abs, hypot, atan2, random } = Math, NO = 40, NJ = 6, POR = 26, OCO = new THREE.MeshBasicMaterial(), C = new THREE.Color();
const cl = (v, a = 0, b = 1) => min(b, max(a, v)), rgb = c => Array.isArray(c) ? c : C.set(c).toArray(), num = (f, x, y, z) => typeof f === 'function' ? f(x, y, z) : f || 0;

// ---- a bancada: junta as peças em duas malhas (cheia e de luz)
const lixo = () => ({ P: [], N: [], C: [], O: [], I: [] });
class Bancada {
  cheio = lixo(); luz = lixo(); d = {};
  // cor: multiplica a sombra da peça. b: osso. b2 e w: segundo osso e quanto dele. bate: peso na batida de asa. br: brilho próprio. tin: tinta por ponto.
  // na malha de luz: alfa por ponto, ad: soma com o fundo, mac: some nas bordas
  p(g, cor, b = 0, o = {}) {
    if (g.isMesh) g = g.geometry; const q = o.luz ? this.luz : this.cheio, a = g.attributes, n = a.position.count, base = q.P.length / 3, k = rgb(cor), M = new THREE.Matrix4(), v = new THREE.Vector3(), w = new THREE.Vector3(), r = o.r || [0, 0, 0], e = o.e || [1, 1, 1], tem = o.at || o.r || o.e; let NM;
    if (tem) { M.compose(v.set(...(o.at || [0, 0, 0])), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), w.set(...(typeof e === 'number' ? [e, e, e] : e))); NM = new THREE.Matrix3().getNormalMatrix(M); }
    for (let i = 0; i < n; i++) {
      v.fromBufferAttribute(a.position, i); w.fromBufferAttribute(a.normal, i); if (tem) { v.applyMatrix4(M); w.applyMatrix3(NM).normalize(); } q.P.push(v.x, v.y, v.z); q.N.push(w.x, w.y, w.z);
      let s0 = 1, s1 = 1, s2 = 1; if (a.color) { s0 = a.color.getX(i); s1 = a.color.getY(i); s2 = a.color.getZ(i); } let c0 = k[0], c1 = k[1], c2 = k[2]; if (o.tin) { const t = o.tin(v.x, v.y, v.z, w); if (Array.isArray(t)) { c0 = t[0]; c1 = t[1]; c2 = t[2]; } else { c0 *= t; c1 *= t; c2 *= t; } }
      q.C.push(c0 * s0, c1 * s1, c2 * s2, o.luz ? cl(num(o.alfa ?? .99, v.x, v.y, v.z), 0, .99) + (o.ad ? 2 : 0) + (o.mac ? 4 : 0) : num(o.br, v.x, v.y, v.z)); q.O.push(b, o.b2 ?? b, o.w ? cl(o.w(v.x, v.y, v.z)) : 0, num(o.bate, v.x, v.y, v.z));
    }
    const vira = tem && M.determinant() < 0, ix = g.index; const m = ix ? ix.count : n; for (let i = 0; i < m; i += 3) { const x = ix ? ix.getX(i) : i, y = ix ? ix.getX(i + 1) : i + 1, z = ix ? ix.getX(i + 2) : i + 2; vira ? q.I.push(base + y, base + x, base + z) : q.I.push(base + x, base + y, base + z); } g.dispose(); return this;
  }
  esf(cor, b, at, e, o = {}) { return this.p(new THREE.SphereGeometry(1, o.nu || 12, o.nv || 8), cor, b, { ...o, at, e }); }
  cx(cor, b, at, e, o = {}) { return this.p(new THREE.BoxGeometry(1, 1, 1), cor, b, { ...o, at, e }); }
  cil(cor, b, at, [r1, r2, h], o = {}) { return this.p(new THREE.CylinderGeometry(r1, r2, h, o.n || 10, o.nh || 1, !!o.oco), cor, b, { ...o, at }); }
  tub(cor, b, pts, r, o = {}) { return this.p(tubo(OCO, pts, typeof r === 'number' ? () => r : r, o.seg || 8, o.rad || 6), cor, b, o); }
  fol(cor, b, nu, nv, f, o = {}) { return this.p(grade(OCO, nu, nv, f, o.gira), cor, b, o); }
  // corpo por estações [z, y, meia largura, meia altura], alisadas
  loft(cor, b, E, o = {}) {
    const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), m = E.length - 1, em = v => { const k = v * m, i = min(m - 1, k | 0), t = k - i, g = j => E[cl(j, 0, m)]; return [0, 1, 2, 3].map(j => cr(g(i - 1)[j], g(i)[j], g(i + 1)[j], g(i + 2)[j], t)); }, nv = o.nv || 20, L = []; for (let j = 0; j <= nv; j++) L.push(em(j / nv));
    return this.fol(cor, b, o.nu || 14, nv, (u, v) => { const [z, y, A, B] = L[Math.round(v * nv)], a = u * PI * 2, q = o.quad || 1, s = sin(a), c = cos(a), sg = (x, e) => Math.sign(x) * Math.pow(abs(x), e); return [sg(s, q) * max(.003, A), y + sg(c, q) * max(.003, B), z, o.cor ? o.cor(a, v, z) : 1]; }, { ...o, gira: true });
  }
  fecha(m) { const f = q => { if (!q.I.length) return null; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(q.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(q.N, 3)); g.setAttribute('aC', new THREE.Float32BufferAttribute(q.C, 4)); g.setAttribute('aO', new THREE.Float32BufferAttribute(q.O, 4)); g.setIndex(q.I); return g; }; const a = f(this.cheio), b = f(this.luz), tri = (this.cheio.I.length + this.luz.I.length) / 3; this.cheio = this.luz = null; return { a, b, d: this.d, tri }; }
}

const OSSOS = /* glsl */`attribute vec4 aC,aO; uniform mat4 uO[${NO}]; uniform float uTempo,uBate,uAmp; uniform vec3 uEixo,uOnda; varying vec3 vN,vW; varying vec4 vC;
  void main(){ vec3 p=position; float w=abs(aO.w); p+=uEixo*aO.w*sin(uTempo*uBate+aO.x*2.13-w*.55+dot(p,uOnda))*uAmp; mat4 A=uO[int(aO.x+.5)]; vec4 q=A*vec4(p,1.); vec3 n=mat3(A)*normal; if(aO.z>.001){ mat4 B=uO[int(aO.y+.5)]; q=mix(q,B*vec4(p,1.),aO.z); n=mix(n,mat3(B)*normal,aO.z); } vC=aC; vN=n; vW=q.xyz; gl_Position=projectionMatrix*viewMatrix*vec4(q.xyz,1.); }`;
const LUZ = CEU_COR + /* glsl */`uniform float uVis,uNev,uPre,uNoite; varying vec3 vN,vW; varying vec4 vC; float bruma(){ float d=length(cameraPosition-vW); return (1.-exp(-pow(d*uNev,1.8)))*.93; }`;
const nada = () => { const g = new THREE.BufferGeometry(); for (const [n, t] of [['position', 3], ['normal', 3], ['aC', 4], ['aO', 4]]) g.setAttribute(n, new THREE.Float32BufferAttribute(new Float32Array(3 * t), t)); return g; };

export function criarPasseio({ dobra, toca = () => false, toque = false, U = {} } = {}) {
  const g = new THREE.Group(), v0 = new THREE.Vector3(), v1 = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), ossos = Array.from({ length: NO }, () => new THREE.Matrix4()), BA = new THREE.Matrix4(), LO = new THREE.Matrix4(), Q = new THREE.Quaternion(), Eu = new THREE.Euler(), es = new THREE.Vector3(), po = new THREE.Vector3();
  for (const k of ['uTopo', 'uMeio', 'uHoriz', 'uLuz', 'uTopo2', 'uMeio2', 'uHoriz2', 'uLuz2']) U[k] ??= { value: new THREE.Color('#cfd6e6') }; U.uSol ??= { value: new THREE.Vector2() }; for (const k of ['uPre', 'uNoite', 'uK', 'uS', 'uTempo']) U[k] ??= { value: 0 };
  const u = { uTopo: U.uTopo, uMeio: U.uMeio, uHoriz: U.uHoriz, uLuz: U.uLuz, uTopo2: U.uTopo2, uMeio2: U.uMeio2, uHoriz2: U.uHoriz2, uLuz2: U.uLuz2, uSol: U.uSol, uEnv: AMBIENTE, uPre: U.uPre, uNoite: U.uNoite, uO: { value: ossos }, uTempo: { value: 0 }, uBate: { value: 8 }, uAmp: { value: 1 }, uEixo: { value: new THREE.Vector3(0, 1, 0) }, uOnda: { value: new THREE.Vector3() }, uVis: { value: 0 }, uNev: { value: .0072 }, uJ: { value: Array.from({ length: NJ }, () => new THREE.Vector4(0, 0, 0, -1)) }, uJv: { value: Array.from({ length: NJ }, () => new THREE.Vector4()) }, uJc: { value: Array.from({ length: NJ }, () => new THREE.Vector4()) } };
  const soma = { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
  const mCheio = new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, uniforms: u, vertexShader: OSSOS, fragmentShader: LUZ + /* glsl */`void main(){ if(uVis<.004) discard; pal(uPre*.38); vec3 V=normalize(cameraPosition-vW),N=normalize(vN); if(!gl_FrontFacing) N=-N; vec3 c=vC.rgb; c=mix(c,c*c*1.2,.3); float l=smoothstep(-.4,1.,dot(N,normalize(vec3(-.42,.78,.46)))), so=max(dot(N,normalize(vec3(SOL.x*1.6,.50,SOL.z*.75))),0.), fr=pow(1.-max(dot(N,V),0.),3.); vec3 amb=mix(gH*.36+.09,mix(gM,gT,.35)*.5+.30,.5+.5*N.y); vec3 q=c*(mix(amb,amb_(N,5.),.6)*.80+mix(gL,vec3(1.),.25)*l*l*.92)+c*gL*so*.8*gS; q+=pow(max(dot(N,normalize(V+normalize(vec3(-.42,.78,.46)))),0.),38.)*.16*gL; q+=mix(gH,gL,.55)*fr*.42; q=mix(q,vC.rgb*1.2+.04,clamp(vC.a,0.,1.)); float f=bruma(); q=mix(q,nevoa(-V),f*(1.-clamp(vC.a,0.,1.)*.6)); gl_FragColor=vec4(tom(q),uVis);
    #include <colorspace_fragment>
    }` });
  const mLuz = new THREE.ShaderMaterial({ ...soma, uniforms: u, vertexShader: OSSOS, fragmentShader: LUZ + /* glsl */`void main(){ pal(uPre*.38); float a=vC.a,m=step(3.99,a); a-=m*4.; float s=step(1.99,a); a-=s*2.; vec3 V=normalize(cameraPosition-vW); if(m>.5) a*=pow(abs(dot(normalize(vN),V)),mix(1.7,2.7,s)); a*=uVis*(1.-bruma()*mix(.7,.35,s)); gl_FragColor=vec4(vC.rgb,1.);
    #include <colorspace_fragment>
    gl_FragColor=vec4(gl_FragColor.rgb*a,a*(1.-s*.92)); }` });
  const mJato = new THREE.ShaderMaterial({ ...soma, uniforms: u, vertexShader: UTIL.replace('uniform float uS, uT, uK, uTempo; uniform vec4 uFase; uniform float uCalmo;', '').replace(/uniform highp sampler2D uRui[\s\S]*/, '') + /* glsl */`attribute vec2 aI; uniform vec4 uJ[${NJ}],uJv[${NJ}],uJc[${NJ}]; varying vec2 vQ; varying vec4 vC; varying float vA; void main(){ int j=int(aI.x+.5); vec4 o=uJ[j],k=uJv[j],c=uJc[j]; float t=o.w,r=aI.y; vec3 e=normalize(vec3(h11(r*3.1+1.)-.5,k.z>0.?abs(h11(r*5.7+2.)-.32)*1.5:h11(r*5.7+2.)-.5,h11(r*7.3+3.)-.5)+1e-4)*(.45+.55*h11(r*11.+4.)); float vida=1.1+.9*h11(r*2.3); float x=t/(k.w*vida); vec3 p=o.xyz+e*k.x*(k.z>0.?t:(1.-exp(-t*2.6))*.42); p.y-=k.z*t*t*.5+(k.z>0.?0.:t*t*.9); if(k.z>0.) p.y+=k.y*t*.35*h11(r*9.); float s=k.y>0.?k.y:-k.y; s=(.35+.65*h11(r*13.))*c.a*(k.z>0.?1.+x*.9:1.-x*.6); vA=t<0.||x>1.?0.:pow(1.-x,k.z>0.?.8:1.2); vC=vec4(c.rgb,k.z>0.?0.:1.); vQ=position.xy; vec4 q=viewMatrix*vec4(p,1.); q.xy+=position.xy*s*step(.001,vA); gl_Position=projectionMatrix*q; }`,
    fragmentShader: /* glsl */`uniform float uVis; varying vec2 vQ; varying vec4 vC; varying float vA; void main(){ float r=length(vQ); if(r>1.) discard; float k=vC.a>.5?pow(1.-r,1.6)+smoothstep(.42,.1,r)*.8:smoothstep(1.,.25,r)*.85; float a=min(k,1.)*vA*uVis; gl_FragColor=vec4(vC.rgb+(vC.a>.5?smoothstep(.45,.0,r)*.5:(vQ.y*.10)),1.);
    #include <colorspace_fragment>
    gl_FragColor=vec4(gl_FragColor.rgb*a,a*(1.-vC.a)); }` });
  const gj = new THREE.BufferGeometry(); { const n = NJ * POR, P = [], I = [], x = []; for (let i = 0; i < n; i++) { for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(a, b, 0); x.push(i / POR | 0, i * .377 + 1); } I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); } gj.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); gj.setAttribute('aI', new THREE.Float32BufferAttribute(x, 2)); gj.setIndex(I); }
  // começam com um triângulo vazio na cena para o jogo já compilar os três materiais no menu
  const oC = new THREE.Mesh(nada(), mCheio), oL = new THREE.Mesh(nada(), mLuz), oJ = new THREE.Mesh(gj, mJato); [oC, oL, oJ].forEach((o, i) => { o.frustumCulled = false; o.matrixAutoUpdate = false; o.renderOrder = 2 + i; g.add(o); }); const vazios = [oC.geometry, oL.geometry];

  const guardados = new Map(), jatos = Array.from({ length: NJ }, () => ({ t: -1 })); let vj = 0, ev = null, lugar = '', prox = 4, desde = 0, ultimo = '', antes = '', saco = [], lado = random() < .5 ? -1 : 1, S = 0; const est = { ms: 0, tri: 0 };
  // ---- o que cada acontecimento enxerga
  const c = {
    // osso solto na pista. giro na ordem: vira (y), empina (x), inclina (z)
    o(i, uu, h, d, ry = 0, rx = 0, rz = 0, s = 1, sy = s, sz = s) {
      if (i === 0) { c.fu = uu; c.fh = h; c.fd = d; } uu += c.du; if (c.junta < 1) d = 22 + (d - 22) * c.junta; const t = c.tam; s *= t; sy *= t; sz *= t; dobra(uu, h, d, v0); dobra(uu, h, d + 1.5, v1); Z.copy(v0).sub(v1).normalize(); const a = cl(uu * U.uK.value, -PI, PI); Y.set(-sin(a), cos(a), 0); X.crossVectors(Y, Z).normalize(); Y.crossVectors(Z, X); BA.makeBasis(X, Y, Z).setPosition(v0); LO.compose(po.set(0, 0, 0), Q.setFromEuler(Eu.set(rx, ry, rz, 'YXZ')), es.set(s, sy, sz)); ossos[i].multiplyMatrices(BA, LO); },
    f(i, p, x, y, z, rx = 0, ry = 0, rz = 0, s = 1, sy = s, sz = s) { LO.compose(po.set(x, y, z), Q.setFromEuler(Eu.set(rx, ry, rz, 'YXZ')), es.set(s, sy, sz)); ossos[i].multiplyMatrices(ossos[p], LO); },
    some(i) { ossos[i].makeScale(0, 0, 0); },
    // segue um caminho f(t) => [u, h, d] olhando para onde vai. vw: quanto do rumo é para a frente
    segue(i, f, t, { vw = 9, rola = .5, s = 1, sobe = 1, vira = 0, nariz = 0 } = {}) { const a = f(t), b = f(t + .08), e = f(t + .3), k = 1 / .08, du = (b[0] - a[0]) * k, dh = (b[1] - a[1]) * k, dd = (b[2] - a[2]) * k + vw, dv = (e[0] - 2 * b[0] + a[0]) * 12; c.o(i, a[0], a[1], a[2], -atan2(du, dd) + vira, atan2(dh, hypot(du, dd)) * sobe + nariz, cl(-dv * rola * .1, -1.1, 1.1), s); return a; },
    ponto(i, x, y, z) { return v1.set(x, y, z).applyMatrix4(ossos[i]); },
    // gotas, faíscas, poeira. g > 0: cai como água; g = 0: faísca que brilha
    jato(uu, h, d, { v = 9, sobe = 9, g = 14, vida = 1, cor = '#ffffff', tam = .5, n = 1 } = {}) { uu += c.du; if (c.junta < 1) d = 22 + (d - 22) * c.junta; for (let k = 0; k < n; k++) { const j = jatos[vj = (vj + 1) % NJ], q = rgb(cor); j.t = 0; j.vida = vida * 2; j.u = uu; j.h = h; j.s = S + d; j.anda = 0; u.uJv.value[vj].set(v * (1 + k * .25), sobe, g, vida); u.uJc.value[vj].set(q[0], q[1], q[2], tam); } },
    // toca uma vez, quando o relógio do acontecimento passa por t. O som vem de onde a coisa está
    som(t, k, vol = .8, tom = 1) { const id = k + t; if (c.t < t || ev.sons.has(id)) return; if (c.t > t + .7 || soa(k, vol, tom)) ev.sons.add(id); },
    // de tempos em tempos, entre a e b
    ritmo(k, a, b, cada, vol = .5, tom = 1) { if (c.t < a || c.t > b) return; const n = Math.floor((c.t - a) / cada), id = k + '~'; if (ev.rit[id] === n) return; ev.rit[id] = n; soa(k, vol, tom * (.95 + random() * .1)); },
    fixo: D => D - (S - ev.S0), D: (t, a = 60, b = 175) => cl(ev.v0 * t, a, b), sua, cl,
  };
  // a tela do celular é estreita e a pista faz curva: quem sairia do quadro chega um pouco mais perto da pista, sem nunca entrar nela
  function enquadra(dt) {
    let alvo = 0; if (!c.R && ev.E.quadro !== 0) { const d = c.junta < 1 ? 22 + (c.fd - 22) * c.junta : c.fd; dobra(0, 3.3, -6.9, v0); dobra(0, 1, 11, v1); const X0 = v0.x, Z0 = v0.z, dx = v1.x - X0, dz = v1.z - Z0, l = hypot(dx, dz), sx = dx / l, sz = dz / l; dobra(c.fu, c.fh, d, v0); const px = v0.x - X0, pz = v0.z - Z0, fr = px * sx + pz * sz, la = -px * sz + pz * sx, lim = cl((typeof innerWidth === 'number' ? innerWidth / innerHeight : .46) * .60, .2, 1) * max(12, fr); if (la > lim) alvo = lim - la; else if (la < -lim) alvo = -lim - la; const m = c.fh + 0 > 11 ? 2 : ev.E.minimo ?? 9.8, L = c.lado; if (alvo && m > 2) { const n = c.fu + alvo; if (n * L < m) alvo = min(abs(c.fu), m) * L - c.fu; if (abs(c.fu) < m) alvo = 0; } }
    c.du = dt ? c.du + (alvo - c.du) * (1 - Math.exp(-dt * 2.6)) : alvo;
  }
  const perto = () => { const D = hypot(c.fu, c.fh, c.fd); return 1 / (1 + Math.pow(D / 70, 2)); }, panDe = () => cl(c.fu / (abs(c.fd) * .42 + 5), -.95, .95);
  function soa(k, vol, tom) { return toca(k, cl(vol * (.35 + .75 * perto())), tom, panDe()); }
  function monta(n) { let m = guardados.get(n); if (m) return m; const t = performance.now(), k = new Bancada(); EVENTOS[n].faz(k); m = k.fecha(); est.ms = performance.now() - t; est.tri = m.tri; est.nome = n; guardados.set(n, m); return m; }
  // durante a corrida a montagem se divide em dois quadros: um modela, o outro fecha a malha
  let fila = '', meia = null; function prepara(n) { if (guardados.has(n)) return true; const t = performance.now(); if (meia?.n !== n) { const k = new Bancada(); EVENTOS[n].faz(k); meia = { n, k }; est.ms = performance.now() - t; return false; } const m = meia.k.fecha(); est.ms2 = performance.now() - t; est.tri = m.tri; est.nome = n; guardados.set(n, m); meia = null; return false; }
  function comeca(n, vel, alt) {
    const E = EVENTOS[n]; if (!E) return false; const m = monta(n); oC.geometry = m.a || vazios[0]; oL.geometry = m.b || vazios[1]; oC.visible = !!m.a; oL.visible = !!m.b; lado = -lado; ev = { n, E, m, t: 0, S0: S, v0: max(14, vel), sons: new Set(), rit: {} }; jatos.forEach(j => { j.t = -1; }); ossos.forEach(o => o.makeScale(0, 0, 0));
    c.lado = E.lado || lado; c.d = m.d; c.v0 = ev.v0; c.acaso = random(); c.u = u; u.uBate.value = E.bate || 8; u.uAmp.value = E.amp ?? 1; u.uEixo.value.set(...(E.eixo || [0, 1, 0])); u.uOnda.value.set(...(E.onda || [0, 0, 0])); u.uNev.value = (E.nev || .0072) * .8; c.du = 0; c.junta = E.junta ?? .74; c.tam = E.tam ?? 1.22; ev.novo = 1; for (const k of E.sons || []) toca(k, 0, 1, 0); g.visible = true; desde = 0; ultimo = n; return true;
  }
  function larga() { ev = null; g.visible = false; oC.geometry = vazios[0]; oL.geometry = vazios[1]; }
  function esquece(fica) { for (const [n, m] of guardados) if (!fica.includes(n) && ev?.n !== n) { m.a?.dispose(); m.b?.dispose(); guardados.delete(n); } }
  function sorteia(l) { if (!saco.length) { saco = [...l]; for (let i = saco.length - 1; i > 0; i--) { const j = random() * (i + 1) | 0; [saco[i], saco[j]] = [saco[j], saco[i]]; } } if (saco.length > 1 && (saco[0] === ultimo || saco[0] === antes)) saco.push(saco.shift()); antes = ultimo; return saco.shift(); }
  function passo(dt, { mundo = '', vel = 0, alt = 0, tempo = 0, ativo = true, falta = 1e4 } = {}) {
    const m = mundo.replace(/_inv$/, ''); { const a = S; S = U.uS.value; if (S < a - 100) { if (ev && !ev.manual) larga(); desde = 0; prox = 3 + random() * 2; } } if (m !== lugar) { lugar = m; saco = []; esquece(PASSEIOS[m] || []); prox = min(prox, desde + 2.6); if (prox - desde < 2) prox = desde + 2 + random() * 1.5; }
    desde += ativo ? dt : 0; if (!ev) { if (g.visible && dt) g.visible = false; const l = PASSEIOS[m]; if (ativo && l?.length && desde > prox && vel > 12) { if (falta < vel * 4.2) return; const n = fila && l.includes(fila) ? fila : fila = sorteia(l); if (!prepara(n)) return; fila = ''; comeca(n, vel, alt); prox = 7 + random() * 7; } if (!ev) return; }
    ev.t += dt; const E = ev.E, sai = ativo || ev.manual ? 0 : 1; ev.fim = sai ? (ev.fim || 0) + dt * 2.2 : ev.fim || 0; if (ev.t > E.dur || ev.fim > 1) return larga();
    c.t = ev.t; c.dt = dt; c.q = ev.t / E.dur; c.vel = vel; c.y0 = -alt; c.K = U.uK.value; c.R = c.K > .05 ? 1 / c.K : 0; if (c.R) { c.junta = 1; c.tam = 1; c.du = 0; } c.ds = S - ev.S0; c.lugar = m; u.uTempo.value = tempo % 600; u.uVis.value = cl(ev.t / (E.entra ?? .5)) * cl((E.dur - ev.t) / (E.sai ?? .6)) * (1 - ev.fim); if (ev.novo) { E.anda(c, c.t, c.lado); enquadra(0); ev.novo = 0; jatos.forEach(j => { j.t = -1; }); } else enquadra(dt); E.anda(c, c.t, c.lado);
    jatos.forEach((j, i) => { const q = u.uJ.value[i]; if (j.t < 0) { q.w = -1; return; } j.t += dt; if (j.t > j.vida) { j.t = -1; q.w = -1; return; } dobra(j.u, j.h, j.s - S, v0); q.set(v0.x, v0.y, v0.z, j.t); }); oJ.visible = jatos.some(j => j.t >= 0);
  }
  return { g, passo, chama(n) { const r = comeca(n, c.vel || 30, 0); if (r) ev.manual = 1; return r; }, para: larga, est, get agora() { return ev && { nome: ev.n, t: ev.t, dur: ev.E.dur }; }, nomes: Object.keys(EVENTOS) };
}
