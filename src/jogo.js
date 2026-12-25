import * as THREE from 'three';
import { MUNDOS, FASES, TAM, VAO } from './mundos.js';
import { PERSONAGENS, ESCORREGADORES } from './loja.js';
import { TIPOS, criarCargas } from './passagens.js';
import { criarCeu } from './ceu.js';
import { criarPista } from './pista.js';
import { lote, arcos, criarPo, criarGotas } from './objetos.js';
import { criarPessoa } from './pessoa.js';
import { criarSom } from './som.js';
import { T as TX } from './textos.js';

const $ = s => document.querySelector(s), { sin, cos, min, max, abs, PI, random } = Math;
const lerp = (a, b, t) => a + (b - a) * t, cl = (v, a = 0, b = 1) => min(b, max(a, v)), sua = t => t * t * (3 - 2 * t), ap = (a, b, v, dt) => lerp(a, b, 1 - Math.exp(-dt * v));
const guarda = { le(k, d) { try { return JSON.parse(localStorage.getItem('escorrega.' + k)) ?? d; } catch { return d; } }, poe(k, v) { try { localStorage.setItem('escorrega.' + k, JSON.stringify(v)); } catch {} } };
const L = (navigator.language || 'pt').toLowerCase().startsWith('pt') ? 'pt' : 'en', T = TX[L]; document.documentElement.lang = L === 'pt' ? 'pt-BR' : 'en';
const toque = matchMedia('(pointer:coarse)').matches;
// o que fica guardado
const B = { moedas: guarda.le('moedas', 0), tem: new Set(guarda.le('tem', ['crianca', 'bacia'])), pers: guarda.le('pers', 'crianca'), esc: guarda.le('esc', 'bacia'), est: guarda.le('est', {}), fase: guarda.le('fase', 0) };
if (!PERSONAGENS.some(p => p.id === B.pers)) B.pers = 'crianca'; if (!ESCORREGADORES.some(p => p.id === B.esc)) B.esc = 'bacia'; if (!FASES[B.fase]) B.fase = 0;
const salva = () => { guarda.poe('moedas', B.moedas); guarda.poe('tem', [...B.tem]); guarda.poe('pers', B.pers); guarda.poe('esc', B.esc); guarda.poe('est', B.est); guarda.poe('fase', B.fase); };
const aberta = i => i === 0 || !!B.est[FASES[i - 1].id];

const tela = $('#tela'), R = new THREE.WebGLRenderer({ canvas: tela, antialias: devicePixelRatio < 1.5, powerPreference: 'high-performance' });
const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(66, 1, .1, 420), V3 = () => ({ value: new THREE.Color() });
const U = { uS: { value: 0 }, uT: { value: 0 }, uK: { value: 0 }, uTempo: { value: 0 }, uFase: { value: new THREE.Vector4() }, uCalmo: { value: 0 }, uTopo: V3(), uMeio: V3(), uHoriz: V3(), uLuz: V3(), uPo: V3(), uP: { value: new Array(12).fill(0) }, uRel: { value: 0 }, uLarg: { value: 6 }, uFr: { value: TAM }, uVel: { value: 0 }, uA: { value: 0 }, uB: { value: 1 }, uFimSeg: { value: 0 }, uRastro: { value: new Array(20).fill(0) }, uNoChao: { value: 1 }, uPx: { value: 1 } };
for (const m of Object.values(MUNDOS)) m.c = { ceu: m.ceu.map(c => new THREE.Color(c)), luz: new THREE.Color(m.luz), po: new THREE.Color(m.po) };
cena.add(criarCeu(U), criarPista(U)); const po = criarPo(U, toque ? 130 : 220); cena.add(po); const gotas = criarGotas(U, 320); cena.add(gotas.o); const cargas = criarCargas(U); cena.add(cargas.g);
const eu = criarPessoa(); cena.add(eu.g, eu.sombra); const som = criarSom();

const J = { modo: 'menu', aba: 'fases', S: 0, i: 0, u: 0, vu: 0, h: 0, vh: 0, ar: false, voo: false, vel: 0, tempo: 0, dir: 0, bat: 0, freio: 0, moedas: 0, combo: 0, uComb: -9, sac: 0, fimT: 0, larg: 6, piloto: false, camU: 0, camH: 0, fov: 66, invul: 0, seq: [], pass: [], menuT: 1, f: B.fase, total: 0 };
let segs = [], calmo = guarda.le('calmo', matchMedia('(prefers-reduced-motion:reduce)').matches), comSom = guarda.le('som', true), E = ESCORREGADORES[0];
const VAOT = VAO[1] - VAO[0], altPulo = m => (m.g < 15 ? 2.3 : 1.75) * (E.pulo || 1), M = i => J.seq[cl(i, 0, J.seq.length - 1)], ultimo = () => J.i >= J.seq.length - 1, tipo = i => TIPOS[J.pass[i]] || TIPOS.salto;
const semente = n => { let a = n * 7919 + 13 + (J.sorte | 0); return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };

function caminho(d) { const f = U.uFase.value, g = (w, p) => sin(w * d + p) - sin(p) - w * d * cos(p); return [g(.021, f.x) * 9 + g(.033, f.y) * 3, g(.027, f.z) * 6 - .0011 * d * d]; }
function dobra(u, h, d, o) { const k = U.uK.value, a = cl(u * k, -PI, PI), c = caminho(d); if (abs(k) < 4e-4) o.set(u + c[0], h + c[1], -d); else o.set(sin(a) / k - sin(a) * h + c[0], (1 - cos(a)) / k + cos(a) * h + c[1], -d); return o; }

// Um mundo: caminho seguro primeiro, obstáculos depois. Sempre existe passagem.
function montar(i, A = M(i - 1), W = M(i), jogo = true) {
  const r = semente(i), s0 = i * TAM, dif = FASES[J.f].dif, obs = [], moedas = [], deco = [], deco2 = [], voa = [], arc = [], tub = W.k > .05, larg = W.larg, fim = jogo && i === J.seq.length - 1;
  let u = 0, s = s0 + (i ? VAO[1] + 34 : 62); const passo = max(16.5, 28 - dif * 2 - i * .6);
  if (jogo) while (s < s0 + TAM + (fim ? -62 : VAO[0] - 34)) {
    const alvo = cl(u + (r() * 2 - 1) * (tub ? 9 : 6.2), -larg + 1.2, larg - 1.2), n = tub ? 3 + (r() * (1.6 + dif * .5) | 0) : (r() < .2 + dif * .13 ? 2 : 1), parede = !tub && r() < .13 + dif * .04 && (i > 0 || dif > 0);
    if (parede) { for (let x = -larg + .4; x <= larg; x += 2.7) obs.push({ u: x, s, e: .72, ey: .62, baixo: true }); for (let j = 0; j < 5; j++) moedas.push({ u, s: s - 5 + j * 2.6, h: .9 + 2.3 * sin(j / 4 * PI) }); }
    else { for (let k = 0, t = 0; k < n && t < 30; t++) { const x = (r() * 2 - 1) * (tub ? larg + 3 : larg - .4), anda = dif > 1 && r() < .12 * dif ? 2 : 0; if (abs(x - alvo) < 2.9 + anda || abs(x) + anda > (tub ? 99 : larg + .6) || obs.some(o => abs(o.s - s) < 4 && abs(o.u - x) < 2.6 + anda + (o.anda || 0))) continue; obs.push({ u: x, u0: x, anda, f: r() * 6, s: s + (r() - .5) * 3, e: .9 + r() * .35 }); k++; }
      const q = 4 + (r() * 3 | 0); if (r() < .8) for (let j = 0; j < q; j++) { const t = j / q; moedas.push({ u: lerp(u, alvo, sua(t)), s: s - passo + 6 + t * (passo - 5), h: .85 }); } u = alvo; }
    // quem pula precisa ter onde cair
    s += passo + (dif > 3 ? 2 : r() * 5) + (parede ? max(0, 2 * Math.sqrt(2 * altPulo(W) / W.g / (E.plana ? (1 + E.plana) / 2 : 1)) * (22 + dif * 3 + i) - passo + 10) : 0);
  }
  if (jogo && !fim) { const P = tipo(i); for (let j = 1; j < 9; j++) { const x = j / 9; moedas.push({ u: (P.du?.(x) || 0) + (P.du ? 0 : sin(j * .8 + i) * 1.3), s: s0 + TAM + VAO[0] + x * VAOT, h: P.h(x) + .8 }); } }
  const meia = tub ? PI / W.k : 0, dens = W.denso ? 3.2 : 8;
  for (let d = i ? VAO[1] : -12; d < TAM + (fim ? 40 : VAO[0] - 4); d += tub ? 7 : dens) for (const l of [-1, 1]) {
    const x = tub ? l * (larg + 4.5 + r() * (meia - larg - 5)) : l * (W.larg + (W.denso ? 1.6 : 4) + r() * r() * (W.k < 0 ? 22 : 34)); deco.push({ u: x, s: s0 + d + r() * 6, h: relevoJS(W, x, s0 + d), e: (tub ? .55 : .8) + r() * (abs(x) > 18 && !tub ? 1.5 : .7) });
  }
  if (W.casa) for (const [d, l] of [[95, 1], [205, -1]]) deco2.push({ u: l * 13, s: s0 + d, h: .2, e: 1.7, r: .2 });
  if (i || !jogo) for (let j = 0; j < 22; j++) voa.push({ u: (r() * 2 - 1) * (tub ? 20 : 26), s: s0 + VAO[0] * .5 + r() * 80, h: 2.5 + r() * 13, e: .6 + r() * 1.1 });
  for (let j = 0; j < 14; j++) voa.push({ u: (r() < .5 ? -1 : 1) * (tub ? r() * 24 : 8 + r() * 16), s: s0 + 40 + r() * (TAM - 70), h: tub ? 6.5 + r() * 4 : 4 + r() * 9, e: .5 + r() * .8 });
  if (!jogo) voa.forEach(o => { if (abs(o.u) < 6) o.u += o.u < 0 ? -6 : 6; });
  if (i && jogo) for (let d = VAO[1] + 14; d < TAM + VAO[0]; d += tub ? 19 : 62) arc.push(s0 + d); if (fim) arc.push(s0 + TAM - 33);
  const g = new THREE.Group(), m = [], ad = (o, vai) => { g.add(o); if (vai) m.push(o); return o; };
  const lo = obs.length ? ad(lote(U, A.obst, W.obst, A.cor[0], W.cor[0], obs), 1) : null; ad(lote(U, A.deco, W.deco, A.cor[1], W.cor[1], deco), 1); ad(lote(U, A.voa, W.voa, A.cor[2], W.cor[2], voa, { giro: .35, boia: .6, corre: tub ? 1 : 0 }), 1);
  if (deco2.length) ad(lote(U, A.deco, 'casa', A.cor[1], '#a8402e', deco2), 1); if (arc.length) ad(arcos(U, A, W, arc), 1);
  const lm = moedas.length ? ad(lote(U, 'moeda', 'moeda', '#ffb51f', '#ffb51f', moedas, { ouro: 1, giro: 2.6 })) : null; cena.add(g); J.total += moedas.length;
  return { i, g, m, obs, moedas, lo, lm };
}
function relevoJS(m, u, s) { const o = max(abs(u) - m.larg - 1.5, 0), q = sua(cl(o / 16)); return m.relevo * q * (.35 + .65 * (.5 + .5 * sin(u * .19 + sin(s * .043) * 2) * cos(s * .061 + u * .07))) + o * o * .002 * m.relevo * .4; }
const some = s => { cena.remove(s.g); s.g.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); };
function arruma() { const quer = [J.i, J.i + 1].filter(i => i < J.seq.length); segs = segs.filter(s => quer.includes(s.i) || s.i === J.i - 1 && J.S < J.i * TAM + VAO[1] + 14 || (some(s), 0)); for (const i of quer) if (!segs.some(s => s.i === i)) segs.push(montar(i)); }

// ---- corrida
function comeca(f = B.fase, i = 0, segue = false) {
  segs.forEach(some); segs = []; B.fase = f; J.f = f; const F = FASES[f]; J.seq = F.mundos.map(([m, pt, en]) => ({ ...MUNDOS[m], pt, en })); J.pass = F.pass; if (!segue) { J.sorte = random() * 1e6 | 0; J.moedas = 0; J.moedasReais = 0; J.pagas = 0; J.total = 0; J.bateu = 0; }
  E = ESCORREGADORES.find(e => e.id === B.esc); eu.vestir(B.pers); eu.usar(B.esc);
  Object.assign(J, { modo: 'jogo', S: i * TAM + (i ? VAO[1] + 6 : 0), i, u: 0, vu: 0, h: 0, vh: 0, ar: false, voo: false, vel: i ? 20 : 8, bat: 0, vidas: 3 + (E.vidas || 0), freio: 0, combo: 0, dir: 0, invul: segue ? 2 : 0, camH: 0, camU: 0, fimT: 0 });
  gotas.limpa(); eu.g.visible = true; eu.g.scale.setScalar(1); U.uRastro.value.fill(0); arruma(); som.volta(); som.mundo(M(i).som, .5, i); $('#menu').hidden = true; $('#fim').classList.remove('v'); $('#hud').classList.add('v'); hud(); nome(M(i)[L]); if (!segue && !i && !Object.keys(B.est).length) dica(T.aj(toque));
}
let tn, td; function nome(t, ms = 2400) { const e = $('#nome'); e.textContent = t; e.classList.add('v'); clearTimeout(tn); tn = setTimeout(() => e.classList.remove('v'), ms); }
function dica(t) { const e = $('#dica'); e.textContent = t; e.classList.add('v'); clearTimeout(td); td = setTimeout(() => e.classList.remove('v'), 4200); }
function hud() { $('#hm').textContent = J.moedas; const v = $('#hv'), n = J.vidas - J.bat; if (v.childElementCount !== J.vidas || v.dataset.n !== String(n)) { v.dataset.n = n; v.replaceChildren(...Array.from({ length: J.vidas }, (_, i) => Object.assign(document.createElement('i'), { className: i < n ? '' : 'x' }))); v.setAttribute('aria-label', String(n)); } }
const estrelas = () => [1, J.moedasReais >= J.total * .7, !J.bateu].filter(Boolean).length;
function mostraFim(venceu) {
  const F = FASES[J.f], q = $('#fim'), bt = q.querySelector('.l'); $('#hud').classList.remove('v'); $('#nome').classList.remove('v'); $('#dica').classList.remove('v'); let premio = 0, novaFase = false;
  if (venceu) { const e = estrelas(), a = B.est[F.id] || 0; if (!a) { premio = 60 + F.dif * 30; novaFase = J.f + 1 < FASES.length; } B.est[F.id] = max(a, e); J.metas = [true, J.moedasReais >= J.total * .7, !J.bateu]; }
  B.moedas += J.moedas - (J.pagas || 0) + premio; J.pagas = J.moedas; salva();
  q.querySelector('h2').textContent = venceu ? T.chegou(F[L]) : M(J.i)[L] + '.'; q.querySelector('.s').textContent = venceu ? (novaFase ? T.nova : '') : T.parouS; q.querySelector('small').textContent = T.ganhou(J.moedas, premio);
  const me = q.querySelector('.metas'); me.replaceChildren(...(venceu ? T.met.map((t, i) => { const d = document.createElement('div'); d.className = J.metas[i] ? 'sim' : ''; d.textContent = t; return d; }) : []));
  const bs = []; const bo = (t, c, f) => { const b = document.createElement('button'); b.className = c; b.textContent = t; b.onclick = e => { e.stopPropagation(); f(b); }; bs.push(b); };
  const custo = 25 + F.dif * 10; if (venceu && novaFase) bo(T.prox, 'go', () => { comeca(J.f + 1); }); else if (!venceu && B.moedas >= custo && J.i > 0) { bo(T.dn, 'go', () => comeca(J.f)); bo(T.seg(custo), 'se', () => { B.moedas -= custo; salva(); comeca(J.f, J.i, true); }); } else bo(T.dn, 'go', () => comeca(J.f)); if (venceu && novaFase) bo(T.dn, 'se', () => comeca(J.f));
  bo(T.ini, 'se', () => menu()); bo(T.mandar, 'se', manda); bt.replaceChildren(...bs); J.frase = T.msg(venceu, F[L], M(J.i)[L]); J.acao = bs[0]; setTimeout(() => { if (J.modo === 'fim' || J.modo === 'venceu') q.classList.add('v'); }, venceu ? 1300 : 800);
}
function acaba() { J.modo = 'fim'; J.fimT = 0; som.fim(); mostraFim(false); }
function vence() { J.modo = 'venceu'; J.fimT = 0; J.h = 0; J.vh = 0; J.ar = false; som.chegada(); const cs = ['#ff5a6a', '#5ad8ff', '#8cff9a', '#ffffff', '#c48cff'].map(c => new THREE.Color(c)); for (let i = 0; i < 120; i++) gotas.solta(J.u + (random() - .5) * 12, 1 + random() * 3, J.S + 4 + random() * 14, (random() - .5) * 9, 6 + random() * 9, J.vel * .4, cs[i % 5], 1.6 + random()); mostraFim(true); }
async function manda(b) { const url = location.protocol.startsWith('http') ? location.href.split('#')[0] : '', txt = J.frase; try { if (navigator.share && toque) return await navigator.share({ title: 'Escorrega', text: txt, ...(url && { url }) }); await navigator.clipboard.writeText((txt + ' ' + url).trim()); b.textContent = T.copiado; } catch (e) { if (e.name !== 'AbortError') { const a = document.createElement('textarea'); a.value = txt; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); b.textContent = T.copiado; } } }
function bate(o) {
  if (J.invul > 0) return; for (let i = 0; i < 34; i++) gotas.solta(J.u + (random() - .5), .5 + J.h, J.S + .8, (random() - .5) * 13, 3 + random() * 7, J.vel * .5 + random() * 8, BR, .9);
  som.batida(); J.combo = 0; J.sac = calmo ? 0 : 1; J.bat++; J.bateu = 1; hud(); if (J.bat >= J.vidas) { J.vh = 7; J.ar = true; J.vu = (J.u - o.u || .5) * 3; return acaba(); }
  J.vel *= .45; J.freio = 1; J.invul = 1.3; J.vu = (J.u > o.u ? 1 : -1) * 6; eu.amassa(J.bat);
}
function pula() { if (J.modo !== 'jogo' || J.ar || J.voo) return; J.vh = Math.sqrt(2 * M(J.i).g * altPulo(M(J.i))); J.ar = true; som.salto(); }

function passo(dt) {
  J.tempo += dt; if (J.modo === 'menu') return passoMenu(dt);
  const m = M(J.i), fr = (J.i + 1) * TAM, fim = ultimo(), jogo = J.modo === 'jogo', dif = FASES[J.f].dif; let x = fim ? -1 : (J.S - fr - VAO[0]) / VAOT; const P = tipo(J.i);
  if (jogo) { J.freio = max(0, J.freio - dt); J.invul = max(0, J.invul - dt); J.vel = ap(J.vel, 21 + dif * 2.3 + J.i * 1.1, J.freio ? .25 : .8, dt); } else { J.vel = ap(J.vel, 0, J.modo === 'venceu' ? 1.15 : 1.6, dt); J.fimT += dt; }
  const ds = J.vel * dt * (J.voo ? lerp(1, P.ritmo, sin(PI * cl(x))) : 1); J.S += ds; if (!fim) x = (J.S - fr - VAO[0]) / VAOT;
  if (jogo && fim && J.S >= fr - 33) vence();
  if (!fim && x >= 0 && !J.voo && x < 1) { J.voo = J.ar = true; som.salto(); som.mundo(M(J.i + 1).som, 2.2, J.i + 1); J.u0 = J.u; }
  const tt = J.voo ? sua(cl((x - .1) / .76)) : 0; let hx = 0, dux = 0;
  if (J.voo) { hx = P.h(cl(x)); dux = P.du?.(cl(x)) || 0; J.h = hx; if (x >= 1) { J.voo = J.ar = false; J.h = 0; J.i++; pousa(1); arruma(); hx = dux = 0; if (jogo) nome(M(J.i)[L]); eu.g.scale.setScalar(1); } }
  else if (J.ar) { J.vh -= m.g * (E.plana && J.vh < 0 ? E.plana : 1) * dt; J.h += J.vh * dt; if (J.h <= 0) { J.h = 0; pousa(cl(-J.vh / 14)); J.ar = false; J.vh = 0; } }
  const A = M(J.i), W = M(J.i + 1), t = J.voo ? tt : 0; mistura(A, W, t, J.voo ? tt : 0, (J.i + 1) * TAM, ultimo() ? 1 : 0); for (const s of segs) for (const o of s.m) o.userData.m.value = s.i <= J.i ? 1 : t;
  // lado
  let dir = J.dir; if (J.piloto && jogo) dir = piloto(); const tub = U.uK.value > .05, vmax = (tub ? 17 : 11.5) * (E.vira || 1); let lim = lerp(A.larg, W.larg, t); const falta = ultimo() ? 999 : (J.i + 1) * TAM + VAO[0] - J.S; if (falta > 0 && falta < 60) lim = lerp(min(A.larg, 5.5, W.larg), lim, cl(falta / 60)); if (J.voo) lim = min(A.larg, W.larg, 6); if (ultimo() && fr - J.S < 90) lim = min(lim, 6); J.larg = lim;
  J.vu = ap(J.vu, dir * vmax, (dir ? 7.5 : 5) * (E.vira || 1), dt); J.u += J.vu * dt; if (abs(J.u) > lim) { J.u = ap(J.u, cl(J.u, -lim, lim), 14, dt); J.vu *= .8; }
  // em tubo não cabe voar mais alto que o teto
  if (J.voo && U.uK.value > .0004) J.h = min(J.h, 1.5 / U.uK.value); const uv = J.u + dux;
  const ra = U.uRastro.value; J.acR = (J.acR || 0) + ds; while (J.acR > 1.2) { J.acR -= 1.2; for (let i = 19; i > 0; i--) ra[i] = ra[i - 1]; ra[1] = J.u; } ra[0] = J.u; U.uNoChao.value = ap(U.uNoChao.value, J.h > .25 ? 0 : 1, 12, dt); const vn = cl(J.vel / 34); U.uVel.value = cl(J.vel / 18);
  if (jogo && !J.ar && J.vel > 4) { const n = (abs(J.vu) * .10 + vn * .9) * dt * 60 * (toque ? .5 : .8); for (let i = random(); i < n; i++) { const l = J.vu > 2 ? -1 : J.vu < -2 ? 1 : (random() < .5 ? -1 : 1); gotas.solta(J.u + l * .95, .15, J.S + (random() - .3), l * (2 + random() * 3 + abs(J.vu) * .35), 1.5 + random() * 2.6 + abs(J.vu) * .12, J.vel * .45, tmpC.copy(U.uHoriz.value).lerp(BR, .55), .5); } }
  if (J.voo && P.jato) for (let i = 0; i < 4; i++) gotas.solta(uv + (random() - .5) * 9, J.h + (random() - .4) * 6, J.S + 14 + random() * 14, (random() - .5) * 3, 5, -J.vel * .5, tmpC.copy(U.uLuz.value), .8);
  gotas.passo(dt); if (jogo) { andam(); colide(); } som.velocidade(vn); som.curva(cl(J.vu / vmax, -1, 1)); { const v = J.ar || !jogo; if (v !== J.somAr) som.noAr(J.somAr = v); }
  // pessoa
  eu.passo(J.tempo, dt, { vx: J.vu, noAr: J.ar, vel: vn, freio: J.freio > .5, festa: J.modo === 'venceu' }); const ang = cl(uv * U.uK.value, -PI, PI), rampa = !J.voo && falta > 0 && falta < 20 ? 3 * ((20 - falta) / 20) ** 2 : 0, hp = J.h + rampa; dobra(uv, hp + .02, 0, eu.g.position);
  J.inc = ap(J.inc || 0, -J.vu * .034, 16, dt); J.bico = ap(J.bico || 0, J.voo ? lerp(.42, -.34, cl(x)) * (P.carga ? .35 : 1) : J.ar ? J.vh * .03 : rampa ? .26 : 0, 8, dt); eu.g.rotation.set(J.bico, -J.vu * .018 + (J.voo && P.giro ? P.giro(x) : 0) + (J.modo === 'venceu' ? sua(cl(J.fimT / 1.6)) * PI * 2.86 : 0), ang + J.inc, 'ZYX'); eu.g.scale.setScalar(J.voo && P.esc ? P.esc(x) : 1);
  if (J.modo === 'fim') { eu.g.rotation.x -= min(J.fimT * 3.4, 1.15); eu.g.rotation.y += min(J.fimT, .9) * 5; }
  eu.g.visible = !(jogo && J.invul > .1 && (J.invul * 8 | 0) % 2 && !calmo); cargas.passo(J.voo ? J.pass[J.i] : '', x, J.tempo, eu.g, ang);
  if (J.voo && P.solto && x > P.solto && !J.est) { J.est = 1; for (let i = 0; i < 26; i++) gotas.solta(uv + (random() - .5) * 2, J.h + 1 + random() * 1.5, J.S, (random() - .5) * 11, random() * 8, J.vel * .7, tmpC.copy(U.uLuz.value), .8); } if (!J.voo) J.est = 0;
  sombra(J.u, rampa, ang, !(J.voo && x > .02 && x < .93)); camera(dt, vn, hp, uv, J.voo ? cl(x) : -1, P);
}
function mistura(A, W, t, tt, fr, fim) {
  U.uT.value = tt; U.uK.value = lerp(A.k, W.k, t); U.uRel.value = lerp(A.relevo, W.relevo, t); U.uLarg.value = lerp(A.larg, W.larg, t); U.uA.value = A.pele; U.uB.value = W.pele; U.uFr.value = fr; U.uFimSeg.value = fim; U.uS.value = J.S; U.uTempo.value = J.tempo % 3600; U.uFase.value.set(.021 * J.S % (2 * PI), .033 * J.S % (2 * PI), .027 * J.S % (2 * PI), 0);
  ['uTopo', 'uMeio', 'uHoriz'].forEach((n, j) => U[n].value.copy(A.c.ceu[j]).lerp(W.c.ceu[j], t)); U.uLuz.value.copy(A.c.luz).lerp(W.c.luz, t); U.uPo.value.copy(A.c.po).lerp(W.c.po, t); const P = U.uP.value; P.fill(0); P[A.feat] += 1 - t; P[W.feat] += t;
}
function sombra(u, rampa, ang, ve) { const s = eu.sombra; dobra(u, .05 + rampa, 0, s.position); s.rotation.set(-PI / 2, 0, ang, 'ZXY'); s.visible = ve; s.scale.setScalar(1 + J.h * .12); s.material.uniforms.a.value = .55 / (1 + J.h * .35); }
const tmpC = new THREE.Color(), BR = new THREE.Color('#fff'), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), cima = new THREE.Vector3();
function camera(dt, vn, hp, uv, x, P) {
  const ret = cam.aspect < .8; J.camU = ap(J.camU, uv, 7, dt); J.camH = ap(J.camH, hp, J.voo ? 5 : 8, dt); J.sac = max(0, J.sac - dt * 2.4); const k = U.uK.value, u = J.camU * (k > .05 ? .97 : .82), ve = J.modo === 'venceu', dist = (ret ? 7.6 : 6.7) + (J.modo === 'fim' ? min(J.fimT, 2) * 1.2 : ve ? -min(J.fimT, 1.5) * 1.1 : 0) + (x >= 0 && P.carga ? sin(PI * x) * 1.6 : 0) - (x >= 0 && P.esc ? (1 - P.esc(x)) * 2.4 : 0);
  dobra(u, 3.05 + J.camH * .86 + (x >= 0 && P.olha ? sin(PI * x) * P.olha : 0), -dist, v1); dobra(lerp(J.camU, uv, .4) * (k > .05 ? 1 : .9), (ve ? 1.35 : 1.0) + J.camH * .74 - (x >= 0 && P.olha ? sin(PI * x) * P.olha * 1.6 : 0), ve ? 4 : 9, v2); if (k > .05 && x >= 0) v1.y = min(v1.y, 1.75 / k);
  const rolo = x >= 0 && P.rolo && !calmo ? P.rolo(x) : 0, a = cl(u * k, -PI, PI) + (calmo ? 0 : J.vu * -.006) + rolo; cam.position.copy(v1); if (J.sac) { cam.position.x += sin(J.tempo * 61) * .22 * J.sac; cam.position.y += sin(J.tempo * 53) * .22 * J.sac; }
  cima.set(-sin(a), cos(a), 0); cam.up.copy(cima); cam.lookAt(v2); J.fov = ap(J.fov, (ret ? 72 : 60) + (calmo ? 0 : vn * 13 + (J.voo ? 9 + (P.fov || 0) * sin(PI * cl(x)) : 0)), 3.4, dt); cam.fov = J.fov; cam.updateProjectionMatrix();
}
function pousa(f) { som.pouso(f); const c = tmpC.copy(U.uHoriz.value).lerp(BR, .6); for (let i = 0; i < 12 + f * 34; i++) { const a = random() * 6.28; gotas.solta(J.u + cos(a), .1, J.S + sin(a), cos(a) * (3 + f * 6), 2 + random() * 5 * f, J.vel * .6 + sin(a) * 5, c, .75); } if (f > .8 && !calmo) J.sac = .35; }
function andam() { for (const s of segs) if (s.i === J.i && s.lo) { let mu = 0; s.obs.forEach((o, i) => { if (!o.anda) return; o.u = o.u0 + sin(J.tempo * 1.5 + o.f) * o.anda; s.lo.userData.P.setX(i, o.u); mu = 1; }); if (mu) s.lo.userData.P.needsUpdate = true; } }
function colide() {
  const ima = E.ima || 0, P = tipo(J.i), dux = J.voo ? P.du?.(cl((J.S - (J.i + 1) * TAM - VAO[0]) / VAOT)) || 0 : 0;
  for (const s of segs) {
    if (!J.voo && s.i === J.i) for (const o of s.obs) { const d = o.s - J.S; if (o.ok || d > 1.5 || d < -1.3) continue; const l = abs(o.u - J.u), alto = o.baixo ? 1.05 : 1.75 * o.e; if (l < .72 + .8 * o.e && Math.hypot(l * .9, d) < .7 + .83 * o.e && J.h < alto) { if (J.invul > 0) continue; o.ok = 1; bate(o); if (J.modo !== 'jogo') return; } }
    let mud = 0; s.moedas.forEach((o, i) => { if (o.ok) return; const d = o.s - J.S; if (d < 2.2 + ima && d > -1.6 && abs(o.u - J.u - dux) < (J.voo ? 2.6 : 1.55) + ima * 1.3 && abs(o.h - J.h - .6) < (J.voo ? 2.8 : 1.7) + ima) { o.ok = 1; s.lm.userData.E.setW(i, 0); mud = 1; pega(o); } }); if (mud) s.lm.userData.E.needsUpdate = true;
  }
}
function pega(o) { const v = E.dobro && random() < E.dobro ? 2 : 1; J.moedas += v; J.moedasReais = (J.moedasReais || 0) + 1; J.combo = J.tempo - J.uComb < 1.6 ? J.combo + 1 : 1; J.uComb = J.tempo; som.moeda(J.combo); tmpC.set('#ffd257'); for (let i = 0; i < 7; i++) gotas.solta(o.u, o.h, o.s, (random() - .5) * 6, random() * 5, J.vel * .8 + (random() - .5) * 6, tmpC, .5); hud(); }
// Piloto de teste: prova que toda descida gerada tem saída.
function piloto() {
  const s = segs.find(s => s.i === J.i); if (!s || J.voo) return cl(-J.u, -1, 1); const perto = s.obs.filter(o => !o.ok && o.s > J.S - 1 && o.s < J.S + 32); if (perto.some(o => o.baixo && o.s - J.S < J.vel * .24 + 1.4 && o.s > J.S)) pula(); const alt = perto.filter(o => !o.baixo); let mel = 0, nota = 1e9;
  for (let x = -J.larg + .3; x <= J.larg; x += .5) { let n = abs(x - J.u) * .5 + abs(x) * .05; for (const o of alt) { const c = o.anda ? o.u0 : o.u, z = 2.7 + (o.anda || 0), l = abs(c - x); if (l < z) n += (z - l) * 60 / (1 + (o.s - J.S) * .12); if ((o.u - J.u) * (o.u - x) < 0 && o.s - J.S < 12) n += 50; } if (n < nota) { nota = n; mel = x; } } return cl((mel - J.u) * 1.4, -1, 1);
}

// ---- menu e loja: a paisagem atrás é o primeiro mundo da fase escolhida, e troca se transformando
let menuA = null, menuW = null, idx = { fases: B.fase, pers: PERSONAGENS.findIndex(p => p.id === B.pers), esc: ESCORREGADORES.findIndex(p => p.id === B.esc) };
const lista = () => J.aba === 'fases' ? FASES : J.aba === 'pers' ? PERSONAGENS : ESCORREGADORES;
function cenario(f) { const W = MUNDOS[FASES[f].mundos[0][0]]; if (menuW === W && segs.length) return; menuA = menuW || W; menuW = W; segs.forEach(some); J.seq = [W]; J.f = f; segs = [montar(0, menuA, W, false)]; J.menuT = menuA === W ? 1 : 0; }
function menu() { Object.assign(J, { modo: 'menu', S: 0, i: 0, u: 0, vu: 0, h: 0, ar: false, voo: false, pagas: 0, fimT: 0 }); menuW = null; segs.forEach(some); segs = []; gotas.limpa(); eu.amassa(0); eu.g.visible = true; eu.g.scale.setScalar(1); U.uRastro.value.fill(0); U.uVel.value = 0; cargas.g.visible = false; $('#fim').classList.remove('v'); $('#hud').classList.remove('v'); $('#menu').hidden = false; som.volta(); idx.fases = B.fase; cenario(B.fase); aba('fases'); }
function aba(a) { J.aba = a; document.querySelectorAll('#abas button').forEach(b => b.setAttribute('aria-selected', b.dataset.a === a)); $('#menu').classList.toggle('loja', a !== 'fases'); if (a !== 'pers') { idx.pers = PERSONAGENS.findIndex(p => p.id === B.pers); eu.vestir(B.pers); } if (a !== 'esc') { idx.esc = ESCORREGADORES.findIndex(p => p.id === B.esc); eu.usar(B.esc); } pinta(); }
function anda(n) { const l = lista(); idx[J.aba] = (idx[J.aba] + n + l.length) % l.length; const o = l[idx[J.aba]]; if (J.aba === 'fases') cenario(idx.fases); else if (J.aba === 'pers') eu.vestir(o.id); else eu.usar(o.id); J.pop = 1; pinta(); }
function pinta() {
  const o = lista()[idx[J.aba]], b = $('#go'); $('#cart').textContent = B.moedas; $('#oq').textContent = o[L]; const e = $('#est'); e.hidden = J.aba !== 'fases'; b.className = 'go'; b.disabled = false; $('#pts').replaceChildren(...lista().map((_, i) => Object.assign(document.createElement('i'), { className: i === idx[J.aba] ? 'on' : '' })));
  if (J.aba === 'fases') { const n = B.est[o.id] || 0; e.replaceChildren(...[0, 1, 2].map(i => Object.assign(document.createElement('i'), { className: i < n ? 'on' : '' }))); e.setAttribute('aria-label', n + '/3'); $('#desc').textContent = o['f' + L]; if (aberta(idx.fases)) b.textContent = T.go; else { b.textContent = T.tranca(FASES[idx.fases - 1][L]); b.disabled = true; } }
  else { $('#desc').textContent = o['d' + L] || ''; const usa = (J.aba === 'pers' ? B.pers : B.esc) === o.id; if (usa) { b.textContent = T.usando; b.disabled = true; } else if (B.tem.has(o.id)) b.textContent = T.usar; else if (B.moedas >= o.preco) b.textContent = T.comprar(o.preco); else { b.textContent = T.falta(o.preco - B.moedas); b.disabled = true; } }
}
function acao() { liga(); const o = lista()[idx[J.aba]]; if (J.aba === 'fases') { if (aberta(idx.fases)) comeca(idx.fases); return; } if (!B.tem.has(o.id)) { if (B.moedas < o.preco) return; B.moedas -= o.preco; B.tem.add(o.id); som.compra(); J.pop = 1.6; } B[J.aba === 'pers' ? 'pers' : 'esc'] = o.id; salva(); pinta(); }
function passoMenu(dt) {
  J.menuT = min(1, J.menuT + dt / 1.5); const t = sua(J.menuT); mistura(menuA, menuW, t, t, -70, 0); for (const s of segs) for (const o of s.m) o.userData.m.value = t; J.pop = max(0, (J.pop || 0) - dt * 2.5); gotas.passo(dt);
  const loja = J.aba !== 'fases', p = loja ? sin(J.pop * PI) * .22 : 0; J.loja = ap(J.loja || 0, loja ? 1 : 0, 5, dt); dobra(0, .06 + sin(J.tempo * 1.4) * .04, 0, eu.g.position); J.volta = loja ? (J.volta || 0) + dt * .8 : ap(((J.volta || 0) + PI) % (2 * PI) - PI, 0, 5, dt); eu.g.rotation.set(sin(J.tempo * 1.1) * .03, J.volta + J.loja * 2.5, sin(J.tempo * .9) * .04, 'ZYX'); eu.g.scale.set(1 + p, 1 - p * .6, 1 + p); eu.passo(J.tempo, dt, { vel: .16 }); sombra(0, 0, 0, true);
  const ret = cam.aspect < .8, q = J.tempo * .12, l = J.loja; dobra(sin(q) * 1.5 * (1 - l), lerp(2.6, 2.1, l), -lerp(ret ? 9.2 : 7.4, ret ? 7.6 : 5.6, l), cam.position); dobra(0, ret ? lerp(-.1, -.55, l) : lerp(-.55, -.45, l), 3 - l * 2.4, v2); cam.up.set(0, 1, 0); cam.lookAt(v2); cam.fov = ret ? 58 : 50; cam.updateProjectionMatrix();
}

// ---- entrada
let ini = false; function liga() { if (!ini) { ini = true; try { som.iniciar(); som.ligar(comSom); } catch {} } }
const tec = {}, lado = () => J.dir = (tec.ArrowRight || tec.KeyD ? 1 : 0) - (tec.ArrowLeft || tec.KeyA ? 1 : 0);
addEventListener('keydown', e => { if (e.target.closest?.('button') && (e.code === 'Space' || e.code === 'Enter')) return; if (['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault(); if (e.repeat) return; tec[e.code] = 1; lado(); const ok = ['Space', 'ArrowUp', 'KeyW', 'Enter'].includes(e.code); if (J.modo === 'menu') { if (e.code === 'ArrowLeft') anda(-1); else if (e.code === 'ArrowRight') anda(1); else if (ok && !$('#go').disabled) acao(); } else if (J.modo === 'jogo') { if (ok) pula(); else if (e.code === 'Escape') menu(); } else if (ok && $('#fim').classList.contains('v')) J.acao.click(); });
addEventListener('keyup', e => { tec[e.code] = 0; lado(); }); addEventListener('blur', () => { for (const k in tec) tec[k] = 0; J.dir = 0; });
let dedo = null; tela.addEventListener('pointerdown', e => { dedo = { id: e.pointerId, x: e.clientX, x0: e.clientX, y: e.clientY, t: performance.now(), m: 0 }; try { tela.setPointerCapture(e.pointerId); } catch {} });
tela.addEventListener('pointermove', e => { if (!dedo || e.pointerId !== dedo.id) return; const d = e.clientX - dedo.x, w = min(innerWidth * .15, 74); dedo.m = max(dedo.m, abs(d)); if (J.modo !== 'jogo') return; if (dedo.y - e.clientY > 46 && !dedo.p) { dedo.p = 1; pula(); } J.dir = abs(d) < 4 ? 0 : cl(d / w, -1, 1); if (abs(d) > w) dedo.x = e.clientX - Math.sign(d) * w; });
const solta = e => { if (!dedo || e.pointerId !== dedo.id) return; const d = e.clientX - dedo.x0; if (J.modo === 'menu') { if (abs(d) > 40) anda(d < 0 ? 1 : -1); } else if (dedo.m < 10 && performance.now() - dedo.t < 280 && e.type === 'pointerup') pula(); dedo = null; J.dir = 0; }; tela.addEventListener('pointerup', solta); tela.addEventListener('pointercancel', solta);
$('#go').onclick = acao; $('#ant').onclick = () => anda(-1); $('#seg').onclick = () => anda(1); $('#ant').setAttribute('aria-label', T.ant); $('#seg').setAttribute('aria-label', T.seguinte); $('#sair').onclick = menu; $('#sair').textContent = T.ini; document.querySelectorAll('#abas button').forEach(b => { b.textContent = T[b.dataset.a]; b.onclick = () => aba(b.dataset.a); });
const rot = () => { $('#bsom').textContent = T.som[+comSom]; $('#bcal').textContent = T.cal[+calmo]; U.uCalmo.value = +calmo; }; $('#bsom').onclick = e => { comSom = !comSom; guarda.poe('som', comSom); if (ini) som.ligar(comSom); rot(); e.currentTarget.blur(); }; $('#bcal').onclick = e => { calmo = !calmo; guarda.poe('calmo', calmo); rot(); e.currentTarget.blur(); }; rot();

let q = min(devicePixelRatio || 1, 1.5); const qm = q, tam = () => { R.setPixelRatio(q); R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); U.uPx.value = q * innerHeight / 800; }; addEventListener('resize', tam); tam();
let ult = 0, soma = 0, nq = 0, manual = false; function quadro(ms) { requestAnimationFrame(quadro); if (manual) return; const dt = min(.05, (ms - ult) / 1000 || .016), real = ms - ult; ult = ms; if (document.hidden) return; for (let r = dt; r > 0; r -= .02) passo(min(r, .02)); R.render(cena, cam);
  if (real < 200) { soma += real; if (++nq >= 50) { const m = soma / nq; if (m > 21 && q > .55) { q = max(.55, q * .84); tam(); } else if (m < 12 && q < qm) { q = min(qm, q * 1.08); tam(); } soma = nq = 0; } } }
addEventListener('visibilitychange', () => { if (ini && comSom) som.ligar(!document.hidden); });
menu(); requestAnimationFrame(quadro);
window.__pular = (f = 1, m = 1) => { comeca(cl(f - 1, 0, FASES.length - 1), m - 1); return J.i; };
window.__teste = { J, B, FASES, MUNDOS, passo(s) { manual = true; for (let i = 0; i < s * 60; i++) passo(1 / 60); R.render(cena, cam); }, ate(x) { manual = true; let k = 0; while (k++ < 9000 && !(J.voo && (J.S - (J.i + 1) * TAM - VAO[0]) / VAOT >= x) && J.modo === 'jogo') { J.invul = 1; passo(1 / 60); } eu.g.visible = true; R.render(cena, cam); }, piloto(v) { J.piloto = v; }, solta() { manual = false; }, aba, anda, pinta, info: () => ({ ...R.info.render, q }) };
