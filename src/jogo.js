import * as THREE from 'three';
import { MUNDOS, TAM, VAO } from './mundos.js';
import { criarCeu } from './ceu.js';
import { criarPista } from './pista.js';
import { lote, arcos, criarPo, criarGotas } from './objetos.js';
import { criarPessoa } from './pessoa.js';
import { criarSom } from './som.js';
import { LEMBRANCAS } from './lembrancas.js';

const $ = s => document.querySelector(s), { sin, cos, min, max, abs, PI } = Math;
const lerp = (a, b, t) => a + (b - a) * t, cl = (v, a = 0, b = 1) => min(b, max(a, v)), sua = t => t * t * (3 - 2 * t), ap = (a, b, v, dt) => lerp(a, b, 1 - Math.exp(-dt * v));
const guarda = { le(k, d) { try { return JSON.parse(localStorage.getItem('escorrega.' + k)) ?? d; } catch { return d; } }, poe(k, v) { try { localStorage.setItem('escorrega.' + k, JSON.stringify(v)); } catch {} } };
const L = (navigator.language || 'pt').toLowerCase().startsWith('pt') ? 'pt' : 'en'; document.documentElement.lang = L === 'pt' ? 'pt-BR' : 'en';
const toque = matchMedia('(pointer:coarse)').matches;
const T = {
  pt: { sub: 'Uma vida inteira descendo numa bacia de alumínio.', go: 'Escorregar', aj: toque ? 'Arraste para os lados. Toque para pular.' : 'Setas para os lados. Espaço para pular.', anos: n => n === 1 ? 'ano' : 'anos', fim: (v, a) => v ? `Você viveu ${v === 1 ? 'uma vida' : v + ' vidas'} e mais ${a} anos.` : `Você escorregou até os ${a} anos.`, levou: 'O que você levou:', nada: 'Você não levou nenhuma lembrança.', rec: r => `Sua descida mais longa: ${r}.`, novo: 'Foi a sua descida mais longa.', dn: 'De novo', mandar: 'Mandar para alguém', copiado: 'Copiado', som: ['Som desligado', 'Som ligado'], cal: ['Movimento normal', 'Movimento calmo'], vida: 'Uma vida inteira. Começa outra.', msg: (f, m) => `${f}${m ? ` Levei comigo: ${m}.` : ''} E você, até onde vai?`, vidas: (v, a) => v ? `${v} ${v === 1 ? 'vida' : 'vidas'} e ${a} anos` : `${a} anos` },
  en: { sub: 'A whole life, sliding down in an aluminium basin.', go: 'Slide', aj: toque ? 'Drag to steer. Tap to jump.' : 'Arrow keys to steer. Space to jump.', anos: n => n === 1 ? 'year old' : 'years old', fim: (v, a) => v ? `You lived ${v === 1 ? 'one life' : v + ' lives'} and ${a} more years.` : `You slid all the way to ${a}.`, levou: 'What you took with you:', nada: 'You took no memories with you.', rec: r => `Your longest slide: ${r}.`, novo: 'Your longest slide so far.', dn: 'Again', mandar: 'Send to someone', copiado: 'Copied', som: ['Sound off', 'Sound on'], cal: ['Normal motion', 'Calm motion'], vida: 'A whole life. Another begins.', msg: (f, m) => `${f}${m ? ` I took with me: ${m}.` : ''} How far will you go?`, vidas: (v, a) => v ? `${v} ${v === 1 ? 'life' : 'lives'} and ${a} years` : `${a} years` },
}[L];

const tela = $('#tela'), R = new THREE.WebGLRenderer({ canvas: tela, antialias: devicePixelRatio < 1.5, powerPreference: 'high-performance' });
const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(66, 1, .1, 420);
const V3 = () => ({ value: new THREE.Color() });
const U = { uS: { value: 0 }, uT: { value: 0 }, uK: { value: 0 }, uTempo: { value: 0 }, uFase: { value: new THREE.Vector4() }, uCalmo: { value: 0 }, uTopo: V3(), uMeio: V3(), uHoriz: V3(), uLuz: V3(), uPo: V3(), uP: { value: new Array(8).fill(0) }, uRel: { value: 0 }, uLarg: { value: 6 }, uFr: { value: TAM }, uVel: { value: 0 }, uA: { value: 0 }, uB: { value: 1 }, uRastro: { value: new Array(20).fill(0) }, uNoChao: { value: 1 }, uPx: { value: 1 } };
const cores = MUNDOS.map(m => ({ ceu: m.ceu.map(c => new THREE.Color(c)), luz: new THREE.Color(m.luz), po: new THREE.Color(m.po) }));
cena.add(criarCeu(U), criarPista(U)); const po = criarPo(U, toque ? 130 : 220); cena.add(po); const gotas = criarGotas(U); cena.add(gotas.o);
const eu = criarPessoa(); cena.add(eu.g, eu.sombra); const som = criarSom();

const J = { modo: 'capa', S: 0, i: 0, u: 0, vu: 0, h: 0, vh: 0, ar: false, voo: false, vel: 0, tempo: 0, dir: 0, bat: -99, freio: 0, moedas: 0, combo: 0, uComb: -9, lem: [], sac: 0, fimT: 0, larg: 6, piloto: false, rolo: 0, camU: 0, camH: 0, fov: 66, invul: 0 };
let segs = [], calmo = guarda.le('calmo', matchMedia('(prefers-reduced-motion:reduce)').matches), comSom = guarda.le('som', true);
const VAOT = VAO[1] - VAO[0], HV = 8.6;
const alturaVoo = x => 3 * (1 - x) + 4 * HV * x * (1 - x);
const semente = n => { let a = n * 7919 + 13 + (J.sorte | 0); return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const altPulo = m => m.g < 15 ? 2.3 : 1.75;
const M = i => MUNDOS[((i % 8) + 8) % 8];

function caminho(d) { const f = U.uFase.value, g = (w, p) => sin(w * d + p) - sin(p) - w * d * cos(p); return [g(.021, f.x) * 9 + g(.033, f.y) * 3, g(.027, f.z) * 6 - .0011 * d * d]; }
function dobra(u, h, d, o) { const k = U.uK.value, a = cl(u * k, -PI, PI), c = caminho(d); if (abs(k) < 4e-4) o.set(u + c[0], h + c[1], -d); else o.set(sin(a) / k - sin(a) * h + c[0], (1 - cos(a)) / k + cos(a) * h + c[1], -d); return o; }

// Um mundo: caminho seguro primeiro, obstáculos depois. Sempre existe passagem.
function montar(i) {
  const r = semente(i), A = M(i - 1), B = M(i), s0 = i * TAM, ciclo = Math.floor(i / 8), obs = [], moedas = [], deco = [], deco2 = [], voa = [], arc = [], tub = B.k > .05, larg = B.larg;
  let u = 0, s = s0 + (i ? VAO[1] + 34 : 60); const passo = max(17, 27 - ciclo * 3 - (i % 8) * .5);
  while (s < s0 + TAM + VAO[0] - 34) {
    const alvo = cl(u + (r() * 2 - 1) * (tub ? 9 : 6.2), -larg + 1.2, larg - 1.2), n = tub ? 4 + (r() * 2 | 0) : (r() < .3 + ciclo * .12 ? 2 : 1), parede = !tub && r() < .2 && i > 0;
    if (parede) { for (let x = -larg + .4; x <= larg; x += 2.7) obs.push({ u: x, s, e: .72, ey: .62, baixo: true }); for (let j = 0; j < 5; j++) moedas.push({ u, s: s - 5 + j * 2.6, h: .9 + 2.3 * sin(j / 4 * PI) }); }
    else { for (let k = 0, t = 0; k < n && t < 30; t++) { const x = (r() * 2 - 1) * (tub ? larg + 3 : larg - .4); if (abs(x - alvo) < 2.9 || obs.some(o => abs(o.s - s) < 4 && abs(o.u - x) < 2.6)) continue; obs.push({ u: x, s: s + (r() - .5) * 3, e: .9 + r() * .35 }); k++; }
      const q = 4 + (r() * 3 | 0); if (r() < .8) for (let j = 0; j < q; j++) { const t = j / q; moedas.push({ u: lerp(u, alvo, sua(t)), s: s - passo + 6 + t * (passo - 5), h: .85 }); } u = alvo; }
    // quem pula precisa ter onde cair
    s += passo + r() * 5 + (parede ? max(0, 2 * Math.sqrt(2 * altPulo(B) / B.g) * 30 - passo + 9) : 0);
  }
  for (let j = 1; j < 8; j++) { const x = j / 8; moedas.push({ u: sin(j * .8 + i) * 1.6, s: s0 + TAM + VAO[0] + x * VAOT, h: alturaVoo(x) + .8 }); }
  const meia = tub ? PI / B.k : 0;
  for (let d = i ? VAO[1] : -10; d < TAM + VAO[0] - 4; d += tub ? 7 : 8) for (const l of [-1, 1]) {
    const x = tub ? l * (larg + 4.5 + r() * (meia - larg - 5)) : l * (B.larg + 4 + r() * r() * (B.k < 0 ? 22 : 34)); const alt = relevoJS(B, x, s0 + d);
    deco.push({ u: x, s: s0 + d + r() * 6, h: alt, e: (tub ? .55 : .8) + r() * (abs(x) > 18 && !tub ? 1.5 : .7) });
  }
  if (B.id === 'fazenda') for (const [d, l] of [[95, 1], [205, -1]]) deco2.push({ u: l * 13, s: s0 + d, h: .2, e: 1.7, r: .2 });
  for (let j = 0; j < 22; j++) voa.push({ u: (r() * 2 - 1) * (tub ? 20 : 26), s: s0 + VAO[0] * .5 + r() * 80, h: 1.5 + r() * 13, e: .6 + r() * 1.1 });
  for (let j = 0; j < 12; j++) voa.push({ u: (r() < .5 ? -1 : 1) * (tub ? r() * 24 : 8 + r() * 16), s: s0 + 80 + r() * (TAM - 110), h: tub ? 6.5 + r() * 4 : 5 + r() * 9, e: .5 + r() * .8 });
  if (i) for (let d = VAO[1] + 14; d < TAM + VAO[0]; d += tub ? 19 : 62) arc.push(s0 + d);
  const g = new THREE.Group(), m = [], ad = (o, vai) => { g.add(o); if (vai) m.push(o); return o; };
  const lo = ad(lote(U, A.obst, B.obst, A.cor[0], B.cor[0], obs), 1); ad(lote(U, A.deco, B.deco, A.cor[1], B.cor[1], deco), 1); ad(lote(U, A.voa, B.voa, A.cor[2], B.cor[2], voa, { giro: .35, boia: .6, corre: tub ? 1 : 0 }), 1);
  if (deco2.length) ad(lote(U, A.deco, 'casa', A.cor[1], '#a8402e', deco2), 1); if (arc.length) ad(arcos(U, A, B, arc), 1);
  const lm = ad(lote(U, 'moeda', 'moeda', '#ffb51f', '#ffb51f', moedas, { ouro: 1, giro: 2.6 })); cena.add(g);
  return { i, g, m, obs, moedas, lo, lm };
}
function relevoJS(m, u, s) { const o = max(abs(u) - m.larg - 1.5, 0), q = sua(cl(o / 16)); return m.relevo * q * (.35 + .65 * (.5 + .5 * sin(u * .19 + sin(s * .043) * 2) * cos(s * .061 + u * .07))) + o * o * .002 * m.relevo * .4; }
const some = s => { cena.remove(s.g); s.g.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); };
function arruma() { const quer = [J.i, J.i + 1]; segs = segs.filter(s => quer.includes(s.i) || s.i === J.i - 1 && J.S < J.i * TAM + VAO[1] + 14 || (some(s), 0)); for (const i of quer) if (!segs.some(s => s.i === i)) segs.push(montar(i)); }

function comeca(i = 0) {
  segs.forEach(some); segs = []; J.sorte = Math.random() * 1e6 | 0; Object.assign(J, { modo: 'jogo', S: i * TAM + (i ? VAO[1] + 6 : 0), i, u: 0, vu: 0, h: 0, vh: 0, ar: false, voo: false, vel: i ? 24 : 9, bat: -99, freio: 0, moedas: 0, combo: 0, lem: [], dir: 0, invul: 0, camH: 0, camU: 0 });
  gotas.limpa(); eu.amassa(0); eu.g.visible = true; U.uRastro.value.fill(0); arruma(); som.volta(); som.mundo(i % 8, .5); $('#cap').hidden = true; $('#fim').classList.remove('v'); $('#idade').classList.add('v'); nome(M(i)[L]);
}
let tn, tl; function nome(t, ms = 2600) { const e = $('#nome'); e.textContent = t; e.classList.add('v'); clearTimeout(tn); tn = setTimeout(() => e.classList.remove('v'), ms); }
const anos = () => { const p = cl((J.S - J.i * TAM) / TAM); return Math.floor(2 + ((J.i % 8) + p) * 10); }, vidas = () => Math.floor(J.i / 8);
function acaba() {
  J.modo = 'fim'; J.fimT = 0; const a = anos(), v = vidas(), tot = v * 80 + a, rec = guarda.le('recorde', 0), novo = tot > rec; if (novo) guarda.poe('recorde', tot); som.fim(); $('#idade').classList.remove('v'); $('#nome').classList.remove('v'); $('#lem').classList.remove('v');
  const f = T.fim(v, a), u = [...new Set(J.lem)].slice(-3); J.frase = T.msg(f, u.join(', ')); $('#fim h2').textContent = f; const ul = $('#fim ul'); ul.replaceChildren(...(u.length ? u : [T.nada]).map(x => Object.assign(document.createElement('li'), { textContent: x }))); if (u.length) { const c = document.createElement('li'); c.textContent = T.levou; c.style.cssText = 'font-style:normal;font-size:16px;opacity:.9'; ul.prepend(c); }
  $('#fim small').textContent = novo ? T.novo : T.rec(T.vidas(Math.floor(rec / 80.001), Math.round(rec - Math.floor(rec / 80.001) * 80))); $('#mandar').textContent = T.mandar; setTimeout(() => { if (J.modo === 'fim') $('#fim').classList.add('v'); }, 650);
}
function bate(o) {
  if (J.invul > 0) return; const c = new THREE.Color('#ffffff'); for (let i = 0; i < 34; i++) gotas.solta(J.u + (Math.random() - .5), .5 + J.h, J.S + .8, (Math.random() - .5) * 13, 3 + Math.random() * 7, J.vel * .5 + Math.random() * 8, c, .9);
  som.batida(); J.combo = 0; J.sac = calmo ? 0 : 1; if (J.tempo - J.bat < 6) { J.vh = 7; J.ar = true; J.vu = (J.u - o.u || .5) * 3; return acaba(); }
  J.bat = J.tempo; J.vel *= .42; J.freio = 1.1; J.invul = 1.1; J.vu = (J.u > o.u ? 1 : -1) * 6; eu.amassa(1);
}
function pula() { if (J.modo !== 'jogo' || J.ar || J.voo) return; J.vh = Math.sqrt(2 * M(J.i).g * altPulo(M(J.i))); J.ar = true; som.salto(); }

function passo(dt) {
  J.tempo += dt; const m = M(J.i), p = M(J.i + 1), fr = (J.i + 1) * TAM, ciclo = vidas(), prog = (J.S - J.i * TAM) / TAM; let x = (J.S - fr - VAO[0]) / VAOT; const jogo = J.modo === 'jogo';
  if (jogo) {
    const alvo = min(46, 23 + (J.i % 8) * 1.15 + ciclo * 4.5); J.freio = max(0, J.freio - dt); J.invul = max(0, J.invul - dt); J.vel = ap(J.vel, alvo, J.freio ? .25 : .75, dt);
  } else if (J.modo === 'fim') { J.vel = ap(J.vel, 0, 1.6, dt); J.fimT += dt; }
  const cam_lenta = J.voo ? lerp(1, .74, sin(PI * cl(x))) : 1; const ds = J.vel * dt * cam_lenta; J.S += ds; x = (J.S - fr - VAO[0]) / VAOT;
  if (x >= 0 && !J.voo && x < 1) { J.voo = true; J.ar = true; som.salto(); som.mundo((J.i + 1) % 8, 2.2); if (jogo) { J.combo = max(J.combo, 1); } }
  const tt = J.voo ? sua(cl((x - .08) / .8)) : 0; U.uT.value = tt;
  if (J.voo) { J.h = alturaVoo(cl(x)); if (x >= 1) { J.voo = J.ar = false; J.h = 0; J.i++; pousa(1); arruma(); segs.forEach(s => { if (s.i === J.i) s.m.forEach(o => o.userData.m.value = 1); }); U.uT.value = 0; if (jogo) { if (J.i % 8 === 0) { som.volta(); nome(T.vida, 3400); eu.amassa(0); } else nome(M(J.i)[L]); } } }
  else if (J.ar) { J.vh -= m.g * dt; J.h += J.vh * dt; if (J.h <= 0) { J.h = 0; if (J.ar) pousa(cl(-J.vh / 14)); J.ar = false; J.vh = 0; } }
  const A = M(J.i), B = M(J.i + 1), t = J.voo ? tt : 0, a = J.i % 8, b = (J.i + 1) % 8;
  // mundo atual -> próximo
  U.uK.value = lerp(A.k, B.k, t); U.uRel.value = lerp(A.relevo, B.relevo, t); U.uLarg.value = lerp(A.larg, B.larg, t); U.uA.value = a; U.uB.value = b; U.uFr.value = (J.i + 1) * TAM; U.uS.value = J.S; U.uTempo.value = J.tempo % 3600; U.uFase.value.set(.021 * J.S % (2 * PI), .033 * J.S % (2 * PI), .027 * J.S % (2 * PI), 0);
  if (J.S < J.i * TAM + VAO[1] + 14 && J.i && !J.voo) { U.uA.value = a; }
  const ca = cores[a], cb = cores[b]; ['uTopo', 'uMeio', 'uHoriz'].forEach((n, j) => U[n].value.copy(ca.ceu[j]).lerp(cb.ceu[j], t)); U.uLuz.value.copy(ca.luz).lerp(cb.luz, t); U.uPo.value.copy(ca.po).lerp(cb.po, t); const P = U.uP.value; P.fill(0); P[a] += 1 - t; P[b] += t;
  for (const s of segs) for (const o of s.m) o.userData.m.value = s.i <= J.i ? 1 : t;
  // lado
  let dir = J.dir; if (J.piloto && jogo) dir = piloto(); const tub = U.uK.value > .05, vmax = tub ? 17 : 11.5; let lim = lerp(A.larg, B.larg, t); const falta = fr + VAO[0] - J.S; if (falta > 0 && falta < 60) lim = lerp(min(A.larg, 5.5, B.larg), lim, cl(falta / 60)); if (J.voo) lim = max(5.5, min(A.larg, B.larg, 6)); J.larg = lim;
  if (J.modo !== 'capa') { J.vu = ap(J.vu, dir * vmax, dir ? 7.5 : 5, dt); J.u += J.vu * dt; if (abs(J.u) > lim) { J.u = ap(J.u, cl(J.u, -lim, lim), 14, dt); J.vu *= .8; } }
  // rastro
  const ra = U.uRastro.value; J.acR = (J.acR || 0) + ds; while (J.acR > 1.2) { J.acR -= 1.2; for (let i = 19; i > 0; i--) ra[i] = ra[i - 1]; ra[1] = J.u; } ra[0] = J.u; U.uNoChao.value = ap(U.uNoChao.value, J.h > .25 ? 0 : 1, 12, dt); const vn = cl(J.vel / 34); U.uVel.value = cl(J.vel / 18);
  if (J.modo !== 'fim' && !J.ar && J.vel > 4) { const n = (abs(J.vu) * .10 + vn * .9) * dt * 60 * (toque ? .5 : .8); for (let i = Math.random(); i < n; i++) { const l = J.vu > 2 ? -1 : J.vu < -2 ? 1 : (Math.random() < .5 ? -1 : 1); gotas.solta(J.u + l * .95, .15, J.S + (Math.random() - .3), l * (2 + Math.random() * 3 + abs(J.vu) * .35), 1.5 + Math.random() * 2.6 + abs(J.vu) * .12, J.vel * .45, tmpC.copy(U.uHoriz.value).lerp(BR, .55), .5); } }
  gotas.passo(dt);
  if (jogo) { colide(); $('#idade b').textContent !== String(anos()) && ($('#idade b').textContent = anos(), $('#idade span').textContent = T.anos(anos())); }
  som.velocidade(vn); som.curva(cl(J.vu / vmax, -1, 1)); { const v = J.ar || J.modo === 'fim'; if (v !== J.somAr) som.noAr(J.somAr = v); }
  // pessoa
  const id = 2 + ((J.i % 8) + cl((J.S - J.i * TAM) / TAM)) * 10, vira = J.i % 8 === 7 && J.voo ? tt : 0; eu.idade(vira ? lerp(id, 2, vira) : (J.i % 8 === 0 && prog > 0 ? 2 + cl(prog) * 10 : id)); eu.passo(J.tempo, dt, { vx: J.vu, noAr: J.ar, vel: vn, freio: J.freio > .5 });
  const ang = cl(J.u * U.uK.value, -PI, PI), rampa = !J.voo && falta > 0 && falta < 20 ? 3 * ((20 - falta) / 20) ** 2 : 0; if (rampa) J.hr = rampa; const hp = J.h + rampa; dobra(J.u, hp + .02, 0, eu.g.position); const inc = -J.vu * .034; J.inc = ap(J.inc || 0, inc, 16, dt); J.bico = ap(J.bico || 0, J.voo ? lerp(.42, -.34, cl(x)) : J.ar ? J.vh * .03 : rampa ? .26 : 0, 8, dt);
  eu.g.rotation.set(J.bico, -J.vu * .018, ang + J.inc, 'ZYX'); if (J.modo === 'fim') { eu.g.rotation.x -= min(J.fimT * 3.4, 1.15); eu.g.rotation.y += min(J.fimT, .9) * 5; }
  eu.g.visible = !(J.invul > .1 && (J.invul * 9 | 0) % 2 && !calmo) || J.modo !== 'jogo';
  dobra(J.u, .05 + rampa, 0, eu.sombra.position); eu.sombra.rotation.set(-PI / 2, 0, 0); eu.sombra.rotation.order = 'ZXY'; eu.sombra.rotation.set(-PI / 2, 0, ang, 'ZXY'); const xs = J.voo && x > .02 && x < .93; eu.sombra.visible = !xs; eu.sombra.scale.setScalar(1 + J.h * .12); eu.sombra.material.uniforms.a.value = .55 / (1 + J.h * .35);
  camera(dt, vn, hp);
}
const tmpC = new THREE.Color(), BR = new THREE.Color('#fff'), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), cima = new THREE.Vector3();
function camera(dt, vn, hp) {
  const ret = cam.aspect < .8; J.camU = ap(J.camU, J.u, 7, dt); J.camH = ap(J.camH, hp, J.voo ? 5 : 8, dt); J.sac = max(0, J.sac - dt * 2.4);
  if (J.modo === 'capa') { const q = J.tempo * .12, d = ret ? 8.4 : 6.6; dobra(sin(q) * 1.6 + (ret ? 0 : .4), 2.5, -d, cam.position); dobra(0, ret ? 1.75 : 1.15, 3, v2); cam.up.set(0, 1, 0); cam.lookAt(v2); cam.fov = ret ? 62 : 50; cam.updateProjectionMatrix(); return; }
  const k = U.uK.value, u = J.camU * (k > .05 ? .97 : .82), dist = (ret ? 7.6 : 6.7) + (J.modo === 'fim' ? min(J.fimT, 2) * 1.2 : 0); dobra(u, 3.05 + J.camH * .86, -dist, v1); dobra(lerp(J.camU, J.u, .4) * (k > .05 ? 1 : .9), 1.0 + J.camH * .74, 9, v2); const a = cl(u * k, -PI, PI) + (calmo ? 0 : J.vu * -.006);
  cam.position.copy(v1); if (J.sac) { cam.position.x += sin(J.tempo * 61) * .22 * J.sac; cam.position.y += sin(J.tempo * 53) * .22 * J.sac; } cima.set(-sin(a), cos(a), 0); cam.up.copy(cima); cam.lookAt(v2); J.fov = ap(J.fov, (ret ? 72 : 60) + (calmo ? 0 : vn * 13 + (J.voo ? 9 : 0)), 3, dt); cam.fov = J.fov; cam.updateProjectionMatrix();
}
function pousa(f) { som.pouso(f); const c = tmpC.copy(U.uHoriz.value).lerp(BR, .6); for (let i = 0; i < 12 + f * 34; i++) { const a = Math.random() * 6.28; gotas.solta(J.u + cos(a), .1, J.S + sin(a), cos(a) * (3 + f * 6), 2 + Math.random() * 5 * f, J.vel * .6 + sin(a) * 5, c, .75); } if (f > .8 && !calmo) J.sac = .35; }
function colide() {
  const tu = U.uK.value > .05;
  for (const s of segs) {
    if (!J.voo && s.i === J.i) for (const o of s.obs) { const d = o.s - J.S; if (o.ok || d > 1.5 || d < -1.3) continue; const l = abs(o.u - J.u), alto = o.baixo ? 1.05 : 1.75 * o.e; if (l < .78 + .82 * o.e && Math.hypot(l * .9, d) < .75 + .85 * o.e && J.h < alto) { o.ok = 1; bate(o); if (J.modo !== 'jogo') return; } }
    let mud = 0; s.moedas.forEach((o, i) => { if (o.ok) return; const d = o.s - J.S; if (d < 2.2 && d > -1.6 && abs(o.u - J.u) < (J.voo ? 2.6 : 1.55) && abs(o.h - J.h - .6) < (J.voo ? 2.6 : 1.7)) { o.ok = 1; s.lm.userData.E.setW(i, 0); mud = 1; pega(o); } }); if (mud) s.lm.userData.E.needsUpdate = true;
  }
}
function pega(o) {
  J.moedas++; J.combo = J.tempo - J.uComb < 1.6 ? J.combo + 1 : 1; J.uComb = J.tempo; som.moeda(J.combo); tmpC.set('#ffd257'); for (let i = 0; i < 7; i++) gotas.solta(o.u, o.h, o.s, (Math.random() - .5) * 6, Math.random() * 5, J.vel * .8 + (Math.random() - .5) * 6, tmpC, .5);
  if (J.moedas % 9 === 0) { const l = LEMBRANCAS[J.i % 8], q = l[Math.random() * l.length | 0][L]; J.lem.push(q); const e = $('#lem'); e.textContent = q; e.classList.add('v'); clearTimeout(tl); tl = setTimeout(() => e.classList.remove('v'), 2400); }
}
// Piloto de teste: prova que toda descida gerada tem saída.
function piloto() {
  const s = segs.find(s => s.i === J.i); if (!s || J.voo) return cl(-J.u); const perto = s.obs.filter(o => !o.ok && o.s > J.S - 1 && o.s < J.S + 32); if (perto.some(o => o.baixo && o.s - J.S < J.vel * .24 + 1.4 && o.s > J.S)) pula(); const alt = perto.filter(o => !o.baixo); let mel = 0, nota = 1e9;
  for (let x = -J.larg + .3; x <= J.larg; x += .5) { let n = abs(x - J.u) * .5 + abs(x) * .05; for (const o of alt) { const l = abs(o.u - x); if (l < 2.7) n += (2.7 - l) * 60 / (1 + (o.s - J.S) * .12); const cr = (o.u - J.u) * (o.u - x) < 0 && o.s - J.S < 12; if (cr) n += 50; } if (n < nota) { nota = n; mel = x; } } return cl((mel - J.u) * 1.4, -1, 1);
}

// entrada
const tec = {}; const lado = () => J.dir = (tec.ArrowRight || tec.KeyD ? 1 : 0) - (tec.ArrowLeft || tec.KeyA ? 1 : 0);
addEventListener('keydown', e => { if (e.target.closest?.('button') && (e.code === 'Space' || e.code === 'Enter')) return; if (['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault(); if (e.repeat) return; tec[e.code] = 1; lado(); if (['Space', 'ArrowUp', 'KeyW', 'Enter'].includes(e.code)) J.modo === 'jogo' ? pula() : vai(); });
addEventListener('keyup', e => { tec[e.code] = 0; lado(); }); addEventListener('blur', () => { for (const k in tec) tec[k] = 0; J.dir = 0; });
let dedo = null; tela.addEventListener('pointerdown', e => { dedo = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), m: 0 }; try { tela.setPointerCapture(e.pointerId); } catch {} });
tela.addEventListener('pointermove', e => { if (!dedo || e.pointerId !== dedo.id) return; const d = e.clientX - dedo.x, w = min(innerWidth * .15, 74); dedo.m = max(dedo.m, abs(d)); if (dedo.y - e.clientY > 46 && !dedo.p) { dedo.p = 1; pula(); } J.dir = abs(d) < 4 ? 0 : cl(d / w, -1, 1); if (abs(d) > w) dedo.x = e.clientX - Math.sign(d) * w; });
const solta = e => { if (!dedo || e.pointerId !== dedo.id) return; if (dedo.m < 10 && performance.now() - dedo.t < 280 && e.type === 'pointerup') pula(); dedo = null; J.dir = 0; }; tela.addEventListener('pointerup', solta); tela.addEventListener('pointercancel', solta);
let ini = false; function vai() { if (J.modo === 'fim' && J.fimT < .7) return; if (!ini) { ini = true; try { som.iniciar(); som.ligar(comSom); } catch {} } comeca(0); }
$('#cap').onclick = vai; $('#fim').onclick = e => { if (!e.target.closest('#mandar')) vai(); };
$('#mandar').onclick = async () => { const url = location.protocol.startsWith('http') ? location.href.split('#')[0] : ''; const txt = J.frase; try { if (navigator.share && toque) return await navigator.share({ title: 'Escorrega', text: txt, ...(url && { url }) }); await navigator.clipboard.writeText((txt + ' ' + url).trim()); $('#mandar').textContent = T.copiado; } catch (e) { if (e.name !== 'AbortError') { const a = document.createElement('textarea'); a.value = txt; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); $('#mandar').textContent = T.copiado; } } };
const rot = () => { $('#bsom').textContent = T.som[+comSom]; $('#bcal').textContent = T.cal[+calmo]; U.uCalmo.value = +calmo; }; $('#bsom').onclick = e => { comSom = !comSom; guarda.poe('som', comSom); if (ini) som.ligar(comSom); rot(); e.currentTarget.blur(); }; $('#bcal').onclick = e => { calmo = !calmo; guarda.poe('calmo', calmo); rot(); e.currentTarget.blur(); }; rot();
$('#sub').textContent = T.sub; $('#go').textContent = T.go; $('#aj').textContent = T.aj; $('#dn').textContent = T.dn;

let q = min(devicePixelRatio || 1, toque ? 1.5 : 1.5), qm = q; const tam = () => { R.setPixelRatio(q); R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); U.uPx.value = q * innerHeight / 800; }; addEventListener('resize', tam); tam();
let ult = 0, som_ms = 0, nq = 0, manual = false; function quadro(ms) { requestAnimationFrame(quadro); if (manual) return; const dt = min(.05, (ms - ult) / 1000 || .016), real = ms - ult; ult = ms; if (document.hidden) return; for (let r = dt; r > 0; r -= .02) passo(min(r, .02)); R.render(cena, cam);
  if (real < 200) { som_ms += real; if (++nq >= 50) { const m = som_ms / nq; if (m > 21 && q > .55) { q = max(.55, q * .84); tam(); } else if (m < 12 && q < qm) { q = min(qm, q * 1.08); tam(); } som_ms = nq = 0; } } }
addEventListener('visibilitychange', () => { if (ini && comSom) som.ligar(!document.hidden); });
arruma(); segs.forEach(s => s.m.forEach(o => o.userData.m.value = s.i === 0 ? 1 : 0)); requestAnimationFrame(quadro);
window.__pular = n => { comeca(cl((n | 0) - 1, 0, 799)); return J.i; };
window.__teste = { J, passo(s) { manual = true; for (let i = 0; i < s * 60; i++) passo(1 / 60); R.render(cena, cam); }, piloto(v) { J.piloto = v; }, solta() { manual = false; }, info: () => ({ ...R.info.render, q }) };
