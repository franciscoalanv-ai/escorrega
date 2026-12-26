import * as THREE from 'three';
import { MUNDOS, FASES, TAM } from './mundos.js';
import { PERSONAGENS, ESCORREGADORES, PODERES } from './loja.js';
import { TIPOS, criarCargas } from './passagens.js';
import { criarCeu } from './ceu.js';
import { criarPista } from './pista.js';
import { lote, arcos, criarPo, criarGotas, criarClima } from './objetos.js';
import { molde } from './moldes.js';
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
const U = { uS: { value: 0 }, uT: { value: 0 }, uK: { value: 0 }, uTempo: { value: 0 }, uFase: { value: new THREE.Vector4() }, uCalmo: { value: 0 }, uTopo: V3(), uMeio: V3(), uHoriz: V3(), uLuz: V3(), uPo: V3(), uP: { value: new Array(13).fill(0) }, uRel: { value: 0 }, uLarg: { value: 6 }, uFr: { value: TAM }, uVel: { value: 0 }, uA: { value: 0 }, uB: { value: 1 }, uFimSeg: { value: 0 }, uVao: { value: new THREE.Vector2() }, uFrente: { value: 240 }, uIri: { value: 0 }, uBatida: { value: 0 }, uNoite: { value: 0 }, uNeve: { value: 0 }, uRastro: { value: new Array(20).fill(0) }, uNoChao: { value: 1 }, uPx: { value: 1 } };
for (const m of Object.values(MUNDOS)) m.c = { ceu: m.ceu.map(c => new THREE.Color(c)), luz: new THREE.Color(m.luz), po: new THREE.Color(m.po) };
cena.add(criarCeu(U), criarPista(U)); const po = criarPo(U, toque ? 130 : 220); cena.add(po); const gotas = criarGotas(U, 320); cena.add(gotas.o); const cargas = criarCargas(U); cena.add(cargas.g); const clima = criarClima(U); cena.add(clima.o);
const eu = criarPessoa(); cena.add(eu.g, eu.sombra); const som = criarSom();


const J = { modo: 'menu', aba: 'fases', S: 0, i: 0, u: 0, vu: 0, h: 0, vh: 0, ar: false, voo: false, vel: 0, tempo: 0, dir: 0, alvo: null, bat: 0, freio: 0, moedas: 0, combo: 0, uComb: -9, sac: 0, fimT: 0, larg: 6, piloto: false, camU: 0, camH: 0, fov: 66, invul: 0, seq: [], pass: [], menuT: 1, f: B.fase, pod: {}, animo: .3, rolo: 0, quer: -9, conta: 0, pausa: false, totais: [], pegas: [] };
let segs = [], calmo = guarda.le('calmo', matchMedia('(prefers-reduced-motion:reduce)').matches), comSom = guarda.le('som', true), E = ESCORREGADORES[0];
const NF = FASES.length, dif = () => J.f, frac = () => J.f / (NF - 1), altPulo = () => 1.95 * (E.pulo || 1), M = i => J.seq[cl(i, 0, J.seq.length - 1)], ultimo = () => J.i >= J.seq.length - 1, passagem = i => J.pass[i] || 'flui';
const velAlvo = i => 18.5 + J.f * 1.35 + i * (1.3 + J.f * .13);           // fase 1: 18 a 24. fase 8: 29 a 42
const reacao = i => lerp(1.32, .92, frac()) * (1 - i * .035);               // segundos entre uma linha de obstáculos e outra
const tamVao = i => cl(velAlvo(i) * .40, 8, 13.5);
const VP = [-16, 30];                                                       // passagem do pássaro
const semente = n => { let a = n * 7919 + 13 + (J.sorte | 0); return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
// a colisão usa o tamanho real do desenho
const med = {}; function medida(n) { if (med[n]) return med[n]; let w = 0, h = -9, d = 0, mi = 9; const xs = []; for (const q of molde(n)) for (let k = 0; k < q.p.length; k += 3) { if (q.p[k + 1] < 2.6) xs.push(abs(q.p[k])); h = max(h, q.p[k + 1]); mi = min(mi, q.p[k + 1]); d = max(d, abs(q.p[k + 2])); } xs.sort((a, b) => a - b); w = xs[Math.floor(xs.length * .96)] || 1; const y = mi < -.15 ? .25 - mi : 0; return med[n] = { w, h: h + y, d, y }; }

function caminho(d) { const f = U.uFase.value, g = (w, p) => sin(w * d + p) - sin(p) - w * d * cos(p); return [g(.021, f.x) * 9 + g(.033, f.y) * 3, g(.027, f.z) * 6 - .0011 * d * d]; }
function dobra(u, h, d, o) { const k = U.uK.value, a = cl(u * k, -PI, PI), c = caminho(d); if (abs(k) < 4e-4) o.set(u + c[0], h + c[1], -d); else o.set(sin(a) / k - sin(a) * h + c[0], (1 - cos(a)) / k + cos(a) * h + c[1], -d); return o; }

// Um cenário: caminho seguro primeiro, obstáculos depois. Sempre existe passagem.
function montar(i, A = M(i - 1), W = M(i), jogo = true) {
  const r = semente(i), s0 = i * TAM, D = J.f, tub = W.k > .05, larg = W.larg, fim = jogo && i === J.seq.length - 1, V = velAlvo(i), tr = reacao(i), saiVao = jogo && !fim && passagem(i) !== 'flui', veioVao = i && passagem(i - 1) !== 'flui';
  const obs = [], moedas = [], pods = [], rota = []; let u = 0, s = s0 + (i ? (veioVao ? (passagem(i - 1) === 'passaro' ? 66 : 34) : 14) : 88), linha = 0; const passo = V * tr, nv = W.obst.filter(o => o[1] !== 'baixo'), bx = W.obst.filter(o => o[1] === 'baixo'), rotaEm = x => { let v = 0; for (const p of rota) if (p.s <= x) v = p.u; return v; };
  if (jogo) { rota.push({ s: s0 - 40, u: 0 }); const fimS = s0 + TAM - (fim ? 62 : saiVao ? 40 : 12); let sem = 0;
    while (s < fimS) {
      const dl = tub ? 9 : min(6.4, tr * 6.2), alvo = cl(u + (r() * 2 - 1) * dl, -larg + 1.3, larg - 1.3), parede = bx.length && !tub && linha > (D ? 0 : 2) && sem > 1 && r() < .22 + D * .015; linha++; sem++;
      if (parede) { sem = 0; const b = bx[r() * bx.length | 0], q = medida(b[0]), n = Math.ceil((larg + 1) * 2 / (q.w * 2 + .25)), dx = (larg + 1) * 2 / n; for (let k = 0; k < n; k++) obs.push({ n: b[0], u: -larg - 1 + dx * (k + .5), s, r: 0, e: 1, t: 'baixo' }); for (let j = 0; j < 5; j++) moedas.push({ u, s: s - 4.6 + j * 2.3, h: .9 + 2 * sin(j / 4 * PI) }); }
      else {
        rota.push({ s: s - passo * .5, u: alvo }); const quantos = tub ? 3 + (r() * (1.6 + D * .38) | 0) : 1 + (r() < .25 + D * .08 ? 1 : 0) + (r() < D * .055 ? 1 : 0);
        for (let k = 0, t = 0; k < quantos && t < 40; t++) { const b = nv[(linha + k + (r() * 2 | 0)) % nv.length], q = medida(b[0]); let jeito = b[1] || ''; if (jeito && r() > .45 + D * .09) jeito = jeito === 'vem' ? 'vem' : ''; const e = .92 + r() * .16, w = q.w * e, an = jeito === 'anda' ? 1.3 + D * .12 : 0; const x = tub ? (r() * 2 - 1) * (larg + 3) : cl((r() * 2 - 1) * larg, -larg + min(w, 1.4), larg - min(w, 1.4)); if (abs(x - alvo) < w + 1.55 + an) continue; if (an && !tub && abs(x) + an > larg + 1) continue; if (obs.some(o => abs(o.s - s) < 5 && abs(o.u - x) < w + medida(o.n).w + .3 + an + (o.an || 0))) continue;
          if (jeito === 'vem') { let livre = true; for (let z = s - 46; z <= s + 4; z += 6) if (abs(rotaEm(z) - x) < w + 1.5) livre = false; if (!livre || obs.some(o => o.t === 'vem' && abs(o.u - x) < 2.5 && abs(o.s - s) < 40)) continue; }
          obs.push({ n: b[0], u: x, u0: x, an, f: r() * 6, s: s + (r() - .5) * 2.4, s1: s, r: jeito === 'vem' ? 0 : (r() - .5) * .5, e, t: jeito }); k++; }
        const q = 4 + (r() * 3 | 0); if (r() < .78) for (let j = 0; j < q; j++) { const t = j / q; moedas.push({ u: lerp(u, alvo, sua(t)), s: s - passo + 5 + t * (passo - 4), h: .85 }); } u = alvo;
        if ((linha === 3 || linha === 9) && r() < (linha === 3 ? .85 : .5) - D * .03) { const ks = ['ima', 'turbo', 'escudo', 'dobro', 'calma', ...(D > 2 ? ['vida'] : [])], t = ks[r() * ks.length | 0]; pods.push({ t, u: alvo, s: s + passo * .45, h: 1.35 }); } }
      s += passo * (parede ? 1.18 : 1) + r() * 3;
    }
    if (saiVao) { const p = passagem(i), g = tamVao(i); if (p === 'vao') for (let j = 0; j < 7; j++) { const x = j / 6; moedas.push({ u: 0, s: s0 + TAM - g * .75 + x * g * 1.5, h: .9 + altPulo() * 4 * x * (1 - x) * .95 }); } else for (let j = 1; j < 9; j++) { const x = j / 9; moedas.push({ u: TIPOS[p].du?.(x) || 0, s: s0 + TAM + VP[0] + x * (VP[1] - VP[0]), h: TIPOS[p].h(x) + .8 }); } }
  }
  const g = new THREE.Group(), m = [], meia = tub ? PI / W.k : 0, ini = i ? (veioVao ? 6 : -2) : -14, fimD = TAM + (fim ? 60 : saiVao ? -7 : 0), blocos = [], ad = o => { g.add(o); if (!o.userData.fixo) m.push(o); return o; };
  // blocos de 80 m: o que está longe ou já passou nem é desenhado
  const adl = (a, b, l, op, feito) => { const q = {}; l.forEach(o => (q[Math.floor((o.s - s0) / 80)] ??= []).push(o)); for (const k in q) { const o = ad(lote(U, a, b, q[k], op)); o.userData.de = s0 + k * 80 - 14; o.userData.ate = s0 + k * 80 + 94; blocos.push(o); feito?.(o, q[k]); } };
  const grupo = (l, chave) => { const q = {}; l.forEach(o => (q[o[chave]] ??= []).push(o)); return Object.entries(q); };
  const parA = (l, j) => l.length ? l[j % l.length][0] : 'nada';
  grupo(obs, 'n').forEach(([n, l], j) => { l.forEach(o => { o.h = medida(n).y; }); adl(parA(A.obst, W.obst.findIndex(x => x[0] === n)), n, l, {}, (o, l) => { o.userData.de -= 60; l.forEach((x, k) => { x.lo = o; x.k = k; }); }); });
  W.deco.forEach(([n, a, b, ps, op = {}], j) => { const l = []; for (let d = ini + (j * 3.1) % ps; d < fimD; d += ps) for (const x of op.lado ? [op.lado] : [-1, 1]) { const y = a + r() * (b - a), uu = tub ? x * (larg + 3.6 + r() * (meia - larg - 4)) : x * (larg + y), s2 = s0 + d + (op.vira || a === b ? 0 : r() * ps * .6); l.push({ u: uu, s: s2, h: 0, r: op.vira || a === b ? (x < 0 ? -PI / 2 : PI / 2) * (op.vira ? 1 : 0) : r() * 6.28, e: a === b ? 1 : .85 + r() * .4 }); } adl(parA(A.deco, j), n, l, { chao: 1 }); });
  if (W.porta && i && jogo) adl('nada', W.porta, [{ u: 0, s: s0 + 6, h: 0, r: 0 }]);
  if (W.teto) { const [n, h, ps] = W.teto, l = []; for (let d = ini + 10; d < fimD; d += ps) l.push({ u: n === 'cipo' ? (r() * 2 - 1) * 14 : 0, s: s0 + d, h, r: 0 }); adl(A.teto?.[0] || 'nada', n, l); }
  W.voa.forEach((n, j) => { const l = []; for (let k = 0; k < (tub ? 8 : 6); k++) l.push({ u: (r() < .5 ? -1 : 1) * (tub ? r() * 20 : 5 + r() * 16), s: s0 + 10 + r() * (TAM - 20), h: tub ? 6 + r() * 3 : 4.5 + r() * 8, r: r() * 6.28, e: .8 + r() * .7 }); adl(A.voa.length ? A.voa[j % A.voa.length] : 'nada', n, l, { giro: .3, boia: .6, corre: 1 }); });
  if (tub && jogo) { const ss = []; for (let d = ini + 14; d < fimD; d += 20) ss.push(s0 + d); ad(arcos(U, W.arcoCor || '#ffffff', ss)); }
  const lm = moedas.length ? ad(lote(U, 'moeda', 'moeda', moedas, { ouro: 1, giro: 2.6, fixo: 1 })) : null; grupo(pods, 't').forEach(([t, l]) => { const o = ad(lote(U, 'poder_' + t, 'poder_' + t, l, { giro: 1.6, boia: .16, fixo: 1 })); l.forEach((x, k) => { x.lo = o; x.k = k; }); });
  cena.add(g); if (jogo) J.totais[i] = moedas.length; return { i, g, m, blocos, obs, moedas, pods, lm, W };
}
const some = s => { cena.remove(s.g); s.g.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); };
function arruma() { segs = segs.filter(s => (s.i >= J.i && s.i <= J.i + 1) || (s.i === J.i - 1 && J.S < J.i * TAM + 30) || (some(s), 0)); for (const i of [J.i, J.i + 1]) if (i < J.seq.length && !segs.some(s => s.i === i)) segs.push(montar(i)); }

// ---- corrida
function comeca(f = B.fase, i = 0, segue = 0) {
  segs.forEach(some); segs = []; B.fase = f; J.f = f; const F = FASES[f]; J.seq = F.mundos.map(m => MUNDOS[m]); J.pass = F.pass; if (!segue) { J.sorte = random() * 1e6 | 0; J.moedas = 0; J.pagas = 0; J.bateu = 0; J.totais = []; J.pegas = []; J.seguiu = 0; } else { J.seguiu = 1; J.pegas.length = i + 1; J.totais.length = i; }
  E = ESCORREGADORES.find(e => e.id === B.esc); eu.vestir(B.pers); eu.usar(B.esc);
  Object.assign(J, { modo: 'jogo', S: segue || i * TAM + (i ? 4 : 0), trocou: 0, avisou: 0, i, u: 0, vu: 0, h: 0, vh: 0, ar: false, voo: false, caiu: false, vel: i || segue ? velAlvo(i) * .7 : 8, bat: 0, vidas: 3 + (E.vidas || 0), freio: 0, combo: 0, dir: 0, alvo: null, invul: segue ? 2.4 : 0, camH: 0, camU: 0, fimT: 0, pod: {}, animo: segue ? .3 : .18, rolo: M(i).inv * PI, quer: -9, pausa: false, conta: 0 });
  dedos.clear(); gotas.limpa(); eu.g.visible = true; eu.g.scale.setScalar(1); U.uRastro.value.fill(0); arruma(); som.musica(F.id, 1 + i * .03); som.recomeca(); som.cena(M(i).amb, .8); $('#menu').hidden = true; $('#fim').classList.remove('v'); $('#fim').inert = true; $('#pausa').hidden = true; $('#hud').classList.add('v'); $('#bt').hidden = true; $('#bpausa').hidden = false; hud(); nome(M(i)[L]); if (E.comeca) poder(E.comeca, false); const n = guarda.le('jogadas', 0); guarda.poe('jogadas', n + 1); if (n < 2 && !segue) dica(T.aj(toque)); else if (M(i).inv) dica(T.inv);
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
}
let tn, td; function nome(t, ms = 2300) { const e = $('#nome'); e.textContent = t; e.classList.add('v'); clearTimeout(tn); tn = setTimeout(() => e.classList.remove('v'), ms); }
function dica(t, ms = 3600) { const e = $('#dica'); e.textContent = t; e.classList.add('v'); clearTimeout(td); td = setTimeout(() => e.classList.remove('v'), ms); }
function hud() { $('#hm').textContent = J.moedas; const v = $('#hv'), n = J.vidas - J.bat; if (v.childElementCount !== J.vidas || v.dataset.n !== String(n)) { v.dataset.n = n; v.replaceChildren(...Array.from({ length: J.vidas }, (_, i) => Object.assign(document.createElement('i'), { className: i < n ? '' : 'x' }))); v.setAttribute('aria-label', T.vidas(n)); } }
function hudPod() { const l = Object.entries(J.pod).filter(e => e[1] > 0), p = $('#hp'); while (p.childElementCount > l.length) p.lastChild.remove(); l.forEach(([k, t], i) => { let e = p.children[i]; if (!e) { e = document.createElement('div'); e.append(document.createElement('span'), document.createElement('i')); p.append(e); } if (e.dataset.k !== k) { e.dataset.k = k; e.firstChild.textContent = PODERES[k][L]; e.style.setProperty('--c', PODERES[k].cor); } e.lastChild.style.transform = `scaleX(${cl(t / (PODERES[k].t * (E.dura || 1)))})`; }); }
function poder(k, fala = true) { if (k === 'vida') { if (J.bat) J.bat--; else J.vidas++; eu.amassa(J.bat); hud(); } else J.pod[k] = PODERES[k].t * (E.dura || 1); if (k === 'turbo') J.sac = calmo ? 0 : .3; if (fala) { som.poder(); nome(PODERES[k][L], 1100); } hudPod(); }
const boas = () => J.pegas.reduce((a, b) => a + (b || 0), 0), total = () => J.totais.reduce((a, b) => a + (b || 0), 0);
function credita() { B.moedas += J.moedas - (J.pagas || 0); J.pagas = J.moedas; salva(); }
function mostraFim(venceu) {
  const F = FASES[J.f], q = $('#fim'), bt = q.querySelector('.l'); $('#hud').classList.remove('v'); $('#nome').classList.remove('v'); $('#dica').classList.remove('v'); $('#bpausa').hidden = true; let premio = 0; const temProx = J.f + 1 < NF, nova = venceu && !B.est[F.id] && temProx;
  if (venceu) { J.metas = [true, boas() >= total() * .7, !J.bateu]; if (!B.est[F.id]) premio = 75 + J.f * 15; B.est[F.id] = max(B.est[F.id] || 0, J.metas.filter(Boolean).length); B.moedas += premio; } credita();
  q.querySelector('h2').textContent = venceu ? T.chegou(F[L]) : M(J.i)[L] + '.'; q.querySelector('.s').textContent = venceu ? (nova ? T.nova : '') : J.caiu ? T.caiu : T.parouS(Math.round(cl(J.S / (J.seq.length * TAM)) * 100)); q.querySelector('small').textContent = T.ganhou(J.moedas, premio);
  q.querySelector('.metas').replaceChildren(...(venceu ? T.met.map((t, i) => { const d = document.createElement('div'); d.className = J.metas[i] ? 'sim' : ''; d.textContent = t; return d; }) : []));
  const bs = [], bo = (t, c, f) => { const b = document.createElement('button'); b.className = c; b.textContent = t; b.onclick = e => { e.stopPropagation(); f(b); }; bs.push(b); }, custo = 50;
  if (venceu && temProx) bo(T.prox, 'go', () => comeca(J.f + 1)); bo(T.dn, venceu && temProx ? 'se' : 'go', () => comeca(J.f)); const ci = J.i, cs = max(ci * TAM + (ci ? 4 : 1), J.S - (J.caiu ? 95 : 30)); if (!venceu && !J.seguiu && J.S > 90 && B.moedas >= custo) bo(T.seg(custo), 'se', () => { B.moedas -= custo; salva(); comeca(J.f, ci, cs); }); bo(T.ini, 'se', () => menu()); bo(T.mandar, 'se', manda); bt.replaceChildren(...bs); J.frase = T.msg(venceu, F[L], M(J.i)[L]); J.acao = bs[0];
  setTimeout(() => { if (J.modo === 'fim' || J.modo === 'venceu') { q.inert = false; q.classList.add('v'); J.abriu = performance.now(); setTimeout(() => { if (q.classList.contains('v')) bs[0].focus({ preventScroll: true }); }, 700); } }, venceu ? 1400 : J.caiu ? 1100 : 800);
}
function acaba() { J.modo = 'fim'; J.fimT = 0; J.pod = {}; hudPod(); som.fim(); mostraFim(false); }
function vence() { J.modo = 'venceu'; J.fimT = 0; J.pod = {}; hudPod(); som.chegada(); const cs = ['#ff5a6a', '#5ad8ff', '#8cff9a', '#ffffff', '#c48cff'].map(c => new THREE.Color(c)); for (let i = 0; i < 120; i++) gotas.solta(J.u + (random() - .5) * 12, 1 + random() * 3, J.S + 4 + random() * 14, (random() - .5) * 9, 6 + random() * 9, J.vel * .4, cs[i % 5], 1.6 + random()); mostraFim(true); }
async function manda(b) { const url = location.protocol.startsWith('http') ? location.href.split('#')[0] : '', txt = J.frase; try { if (navigator.share && toque) return await navigator.share({ title: 'Escorrega', text: txt, ...(url && { url }) }); await navigator.clipboard.writeText((txt + ' ' + url).trim()); b.textContent = T.copiado; } catch (e) { if (e.name !== 'AbortError') { const a = document.createElement('textarea'); a.value = txt; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); b.textContent = T.copiado; } } }
function bate(o) {
  if (J.invul > 0) return; if (J.pod.turbo > 0 || J.pod.escudo > 0) { if (J.pod.escudo > 0 && !(J.pod.turbo > 0)) { J.pod.escudo = 0; hudPod(); J.invul = .8; } som.quebra(); J.sac = calmo ? 0 : .5; o.lo.userData.E.setW(o.k, 0); o.lo.userData.E.needsUpdate = true; for (let i = 0; i < 26; i++) gotas.solta(o.u + (random() - .5) * 2, .5 + random() * 2, o.s, (random() - .5) * 14, 4 + random() * 8, J.vel * .9 + random() * 9, tmpC.copy(U.uLuz.value), 1); return; }
  for (let i = 0; i < 34; i++) gotas.solta(J.u + (random() - .5), .5 + J.h, J.S + .8, (random() - .5) * 13, 3 + random() * 7, J.vel * .5 + random() * 8, BR, .9);
  som.batida(); navigator.vibrate?.(60); J.combo = 0; J.sac = calmo ? 0 : 1; J.bat++; J.bateu = 1; J.animo = max(.1, J.animo - .32); hud(); if (J.bat >= J.vidas) { J.vh = 7; J.ar = true; J.vu = (J.u - o.u || .5) * 3; return acaba(); }
  J.vel *= .5; J.freio = .8; J.invul = 1.4; const l = J.u > o.u ? 1 : -1; if (J.alvo === null) J.vu = l * 6; eu.amassa(J.bat);
}
function pula() { if (J.modo !== 'jogo' || J.voo || J.pausa) return; if (J.ar) { J.quer = J.tempo; return; } J.vh = Math.sqrt(2 * M(J.i).g * altPulo()); J.ar = true; J.quer = -9; som.salto(); }

function passo(dt0) {
  if (J.modo === 'menu') { J.tempo += dt0; return passoMenu(dt0); } if (J.pausa) { if (J.conta > 0) { J.conta -= dt0; $('#conta').textContent = Math.ceil(J.conta) || ''; if (J.conta <= 0) { J.pausa = false; $('#conta').hidden = true; som.dorme(false); $('#bpausa').hidden = false; } } return; }
  const jogo = J.modo === 'jogo', dt = dt0 * (jogo && J.pod.calma > 0 ? .62 : 1); J.tempo += dt; const m = M(J.i), fr = (J.i + 1) * TAM, fim = ultimo(), P = passagem(J.i), g = P === 'vao' && !fim ? tamVao(J.i) : 0, turbo = J.pod.turbo > 0;
  if (jogo) { J.freio = max(0, J.freio - dt); J.invul = max(0, J.invul - dt); J.vel = ap(J.vel, velAlvo(J.i + cl((J.S - J.i * TAM) / TAM)) * (turbo ? 1.45 : 1), J.freio ? .25 : turbo ? 3 : 1.1, dt); let mu = 0; for (const k in J.pod) if (J.pod[k] > 0) { J.pod[k] -= dt0; mu = 1; if (J.pod[k] <= 0) { J.pod[k] = 0; if (k === 'turbo') J.invul = .9; } } if (mu) hudPod(); J.animo = cl(J.animo + dt * .006, .1, 1); som.animo(J.animo); }
  else { J.vel = ap(J.vel, 0, J.modo === 'venceu' ? 1.15 : J.caiu ? .5 : 1.6, dt); J.fimT += dt; }
  const TP = J.voo ? TIPOS[P] : null, cx = J.voo ? (J.S - fr - VP[0]) / (VP[1] - VP[0]) : -1, ds = J.vel * dt * (J.voo ? lerp(1, .62, sin(PI * cl(cx))) : 1); J.S += ds; const b = J.S - fr, x = J.voo ? cl((b - VP[0]) / (VP[1] - VP[0])) : -1;
  if (jogo && fim && b >= -33) vence();
  if (!fim && P === 'passaro' && !J.voo && b >= VP[0] && b < VP[1] && jogo) { J.voo = J.ar = true; J.h0 = J.h; som.passaro(); som.salto(); }
  // altura
  if (J.voo) { J.h = TIPOS[P].h(x) - 3 * (1 - x) + (J.h0 || 0) * (1 - cl(x * 5)); if (x >= 1) { J.voo = J.ar = false; J.h = 0; J.h0 = 0; pousa(1); } }
  else if (J.caiu) { J.vh -= 26 * dt; J.h += J.vh * dt; }
  else if (J.ar) { J.vh -= m.g * (E.plana && J.vh < 0 ? E.plana : 1) * dt; J.h += J.vh * dt; if (J.h <= 0) { J.h = 0; const f = -J.vh; J.ar = false; J.vh = 0; if (!(g && b > -g / 2 && b < g / 2)) { pousa(cl(f / 16)); if (jogo && J.tempo - J.quer < .15) pula(); } } }
  if (jogo && g && !J.ar && b > -g / 2 + .5 && b < g / 2 - .3) { if (turbo || J.pod.escudo > 0) { if (!turbo) { J.pod.escudo = 0; hudPod(); som.quebra(); } J.vh = Math.sqrt(2 * m.g * altPulo() * 1.3); J.ar = true; } else { J.caiu = true; J.vh = -2; J.ar = true; som.queda(); acaba(); } }
  if (jogo && g && b > -70 && b < -60 && !J.avisou) { J.avisou = 1; if (guarda.le('vaos', 0) < 4) { dica(T.vao, 1700); guarda.poe('vaos', guarda.le('vaos', 0) + 1); } } if (b > 0) J.avisou = 0;
  // o próximo lugar vem na sua direção como uma onda
  const A = M(J.i), W = M(J.i + 1), onda = fim ? 0 : cl((b + 190) / 150), t = fim ? 0 : sua(cl((b + 78) / 100)); U.uFrente.value = fim ? 999 : lerp(250, -34, onda); U.uIri.value = fim || calmo ? 0 : 1;
  if (!fim && b > -60 && !J.trocou) { J.trocou = 1; som.cena(W.amb, 2.6); som.ritmo(1 + (J.i + 1) * .03); } mistura(A, W, t, fr, fim ? 1 : 0); U.uVao.value.set(...(fim ? [0, 0] : g ? [-g / 2, g / 2] : P === 'passaro' ? [VP[0] + 2, 14] : [0, 0]));
  for (const s of segs) { const v = s.i <= J.i ? 1 : -1; for (const o of s.m) o.userData.m.value = v; for (const o of s.blocos) o.visible = o.userData.ate > J.S - 12 && o.userData.de < J.S + 225; }
  if (!fim && b >= 28 && !J.voo) { J.i++; J.trocou = 0; arruma(); U.uFrente.value = 250; mistura(M(J.i), M(J.i + 1), 0, (J.i + 1) * TAM, ultimo() ? 1 : 0); U.uVao.value.set(0, 0); if (jogo) { nome(M(J.i)[L]); J.animo = cl(J.animo + .05); if (M(J.i).inv && !A.inv) dica(T.inv, 3000); } for (const s of segs) for (const o of s.m) o.userData.m.value = s.i <= J.i ? 1 : -1; }
  som.invertido(!!(t > .5 ? W : A).inv); J.rolo = lerp(A.inv, W.inv, t) * PI; if (J.i !== segs[0]?.i && segs.length > 2) arruma();
  // lados
  let dir = J.dir; if (J.piloto && jogo) { dir = piloto(); if (J.piloto > 1) { (J.fila ??= []).push(dir); dir = J.fila.length > J.piloto ? J.fila.shift() : 0; if (random() < .012) J.fila.fill(0); } } const tub = U.uK.value > .05, ve = E.vira || 1, vmax = (tub ? 19 : 12.5) * ve * (1 + frac() * .25); let lim = lerp(A.larg, W.larg, t); if (J.i < J.seq.length - 1 && b > -75) lim = min(lim, lerp(A.larg, min(A.larg, W.larg), cl((b + 75) / 50))); if (fim && b > -90) lim = min(lim, 6); if (J.voo) lim = min(lim, 6); J.larg = lim;
  if (J.alvo !== null && jogo && !J.piloto) { J.alvo = cl(J.alvo, -lim, lim); const q = cl((J.alvo - J.u) * 17 * ve, -34, 34); J.vu = ap(J.vu, q, 32, dt); } else J.vu = ap(J.vu, dir * vmax, (dir ? 9.5 : 8) * ve, dt); J.u += J.vu * dt; if (abs(J.u) > lim) { J.u = ap(J.u, cl(J.u, -lim, lim), 14, dt); J.vu *= .8; }
  const dux = J.voo ? TIPOS[P].du?.(x) || 0 : 0, uv = J.u + dux, ra = U.uRastro.value; J.acR = (J.acR || 0) + ds; while (J.acR > 1.2) { J.acR -= 1.2; for (let i = 19; i > 0; i--) ra[i] = ra[i - 1]; ra[1] = J.u; } ra[0] = J.u; U.uNoChao.value = ap(U.uNoChao.value, abs(J.h) > .25 ? 0 : 1, 12, dt); const vn = cl(J.vel / 44); U.uVel.value = cl(J.vel / 18); U.uBatida.value = calmo ? .3 : .5 + .5 * J.animo;
  if (jogo && !J.ar && J.vel > 4) { const n = (abs(J.vu) * .08 + vn * 1.1) * dt * 60 * (toque ? .45 : .8); for (let i = random(); i < n; i++) { const l = J.vu > 2 ? -1 : J.vu < -2 ? 1 : (random() < .5 ? -1 : 1); gotas.solta(J.u + l * .95, .15, J.S + (random() - .3), l * (2 + random() * 3 + abs(J.vu) * .3), 1.5 + random() * 2.6 + abs(J.vu) * .1, J.vel * .45, tmpC.copy(U.uHoriz.value).lerp(BR, .55), .5); } }
  if (turbo) for (let i = 0; i < 3; i++) gotas.solta(J.u + (random() - .5) * 1.6, .4 + random(), J.S - 1, (random() - .5) * 2, 1, J.vel * .2, tmpC.set('#6ff0ff'), .45);
  gotas.passo(dt); if (jogo) { mexe(dt); colide(); } som.noAr(J.ar || !jogo); som.curva(cl(J.vu / 14, -1, 1)); som.velocidade(vn * (J.modo === 'fim' ? 0 : 1)); const tc = lerp(+(A.clima === 'chuva'), +(W.clima === 'chuva'), t); clima.passo(tc); U.uNeve.value = lerp(+(A.clima === 'neve'), +(W.clima === 'neve'), t);
  // pessoa
  eu.passo(J.tempo, dt, { vx: J.vu, noAr: J.ar, vel: vn, freio: J.freio > .5, festa: J.modo === 'venceu' }); if (J.voo && U.uK.value > .0004) J.h = min(J.h, 1.5 / U.uK.value); const ang = cl(uv * U.uK.value, -PI, PI); dobra(uv, J.h + .02, 0, eu.g.position);
  J.inc = ap(J.inc || 0, cl(-J.vu * .032, -.6, .6), 18, dt); J.bico = ap(J.bico || 0, J.voo ? 0 : J.caiu ? -.7 : J.ar ? J.vh * .03 : 0, 8, dt); eu.g.rotation.set(J.bico, cl(-J.vu * .018, -.4, .4) + (J.modo === 'venceu' ? sua(cl(J.fimT / 1.6)) * PI * 2.86 : 0), ang + J.inc, 'ZYX'); if (J.modo === 'fim' && !J.caiu) { eu.g.rotation.x -= min(J.fimT * 3.4, 1.15); eu.g.rotation.y += min(J.fimT, .9) * 5; }
  eu.g.visible = !(jogo && J.invul > .1 && (J.invul * 8 | 0) % 2 && !calmo); eu.escudo(J.pod.escudo > 0, turbo, J.tempo); cargas.passo(J.voo ? P : '', x, J.tempo, eu.g, ang); sombra(J.u, ang, !J.caiu && !(P !== 'flui' && !fim && b > U.uVao.value.x && b < U.uVao.value.y)); camera(dt0, vn, uv, turbo);
}
function mistura(A, W, t, fr, fim) {
  U.uT.value = t; U.uK.value = lerp(A.k, W.k, t); U.uRel.value = lerp(A.relevo, W.relevo, t); U.uLarg.value = lerp(A.larg, W.larg, t); U.uA.value = A.pele; U.uB.value = W.pele; U.uFr.value = fr; U.uFimSeg.value = fim; U.uS.value = J.S; U.uTempo.value = J.tempo % 3600; U.uFase.value.set(.021 * J.S % (2 * PI), .033 * J.S % (2 * PI), .027 * J.S % (2 * PI), 0); U.uNoite.value = lerp(+!!A.noite, +!!W.noite, t);
  ['uTopo', 'uMeio', 'uHoriz'].forEach((n, j) => U[n].value.copy(A.c.ceu[j]).lerp(W.c.ceu[j], t)); U.uLuz.value.copy(A.c.luz).lerp(W.c.luz, t); U.uPo.value.copy(A.c.po).lerp(W.c.po, t); const P = U.uP.value; P.fill(0); P[A.feat] += 1 - t; P[W.feat] += t;
}
function sombra(u, ang, ve) { const s = eu.sombra; dobra(u, .05, 0, s.position); s.rotation.set(-PI / 2, 0, ang, 'ZXY'); s.visible = ve; s.scale.setScalar(1 + max(J.h, 0) * .12); s.material.uniforms.a.value = .55 / (1 + max(J.h, 0) * .35); }
const tmpC = new THREE.Color(), BR = new THREE.Color('#fff'), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), cima = new THREE.Vector3();
function camera(dt, vn, uv, turbo) {
  const ret = cam.aspect < .8, hp = J.caiu ? 0 : J.h; J.camU = ap(J.camU, uv, 9, dt); J.camH = ap(J.camH, hp, J.voo ? 5 : 8, dt); J.sac = max(0, J.sac - dt * 2.4); const k = U.uK.value, u = J.camU * (k > .05 ? .97 : .80), ve = J.modo === 'venceu', dist = (ret ? 7.4 : 6.7) + (J.modo === 'fim' ? min(J.fimT, 2) * 1.2 : ve ? -min(J.fimT, 1.5) * 1.1 : 0) + (J.voo ? 1.6 : 0) * .8;
  dobra(u, (ret ? 3.5 : 3.05) + J.camH * .8, -dist, v1); dobra(lerp(J.camU, uv, .4) * (k > .05 ? 1 : .86), (ve ? 1.35 : 1.0) + J.camH * .62, ve ? 4 : ret ? 11 : 9, v2); const rolo = J.rolo, a = cl(u * k, -PI, PI) + (calmo ? 0 : cl(J.vu * -.005, -.1, .1)) + rolo; cam.position.copy(v1); if (J.sac) { cam.position.x += sin(J.tempo * 61) * .2 * J.sac; cam.position.y += sin(J.tempo * 53) * .2 * J.sac; }
  cima.set(-sin(a), cos(a), 0); cam.up.copy(cima); cam.lookAt(v2); J.fov = ap(J.fov, (ret ? 71 : 60) + (calmo ? 0 : vn * 14 + (turbo ? 10 : 0) + (J.voo ? 8 : 0)), 3.4, dt); cam.fov = J.fov; cam.updateProjectionMatrix();
}
function pousa(f) { som.pouso(f); const c = tmpC.copy(U.uHoriz.value).lerp(BR, .6); for (let i = 0; i < 8 + f * 26; i++) { const a = random() * 6.28; gotas.solta(J.u + cos(a), .1, J.S + sin(a), cos(a) * (3 + f * 6), 2 + random() * 5 * f, J.vel * .6 + sin(a) * 5, c, .75); } if (f > .8 && !calmo) J.sac = .3; }
function mexe(dt) { const v = 5 + J.f * .9; for (const s of segs) for (const o of s.obs) { const d = o.s - J.S; if (d > 135 || d < -14 || !o.t || o.t === 'baixo') continue; const P = o.lo.userData.P; if (o.t === 'vem') { o.s -= v * dt; P.setZ(o.k, o.s); } else { o.u = o.u0 + sin(J.tempo * (1.3 + J.f * .1) + o.f) * o.an; P.setX(o.k, o.u); } P.needsUpdate = true; } }
function colide() {
  const ima = (E.ima || 0) + (J.pod.ima > 0 ? 4.5 : 0), dux = J.voo ? TIPOS[passagem(J.i)].du?.(cl((J.S - (J.i + 1) * TAM - VP[0]) / (VP[1] - VP[0]))) || 0 : 0;
  for (const s of segs) {
    if (!J.voo) for (const o of s.obs) { const d = o.s - J.S; if (o.ok || d > 4 || d < -4) continue; const q = medida(o.n), w = q.w * o.e * .88 + .72, z = q.d * o.e * .85 + .62; if (abs(o.u - J.u) < w && abs(d) < z && J.h < q.h * o.e * .86 - .12) { if (J.invul > 0) continue; o.ok = 1; bate(o); if (J.modo !== 'jogo') return; } }
    let mud = 0; s.moedas.forEach((o, i) => { if (o.ok) return; const d = o.s - J.S; if (d < 1.9 + ima && d > -1.6 && abs(o.u - J.u - dux) < (J.voo ? 2.6 : 1.55) + ima * 1.2 && abs(o.h - J.h - .6) < (J.voo ? 2.8 : 1.6) + ima * .5) { o.ok = 1; s.lm.userData.E.setW(i, 0); mud = 1; pega(o, s.i); } }); if (mud) s.lm.userData.E.needsUpdate = true;
    for (const o of s.pods) { const d = o.s - J.S; if (!o.ok && abs(d) < 1.6 && abs(o.u - J.u) < 1.9 && J.h < 2.6) { o.ok = 1; o.lo.userData.E.setW(o.k, 0); o.lo.userData.E.needsUpdate = true; poder(o.t); } }
  }
}
function pega(o, i) { const v = (J.pod.dobro > 0 ? 2 : 1) * (E.dobro && random() < E.dobro ? 2 : 1); J.moedas += v; J.pegas[i] = (J.pegas[i] || 0) + 1; J.combo = J.tempo - J.uComb < 1.6 ? J.combo + 1 : 1; J.uComb = J.tempo; J.animo = cl(J.animo + .009); som.moeda(J.combo); tmpC.set('#ffd257'); for (let i = 0; i < 6; i++) gotas.solta(o.u, o.h, o.s, (random() - .5) * 6, random() * 5, J.vel * .8 + (random() - .5) * 6, tmpC, .5); hud(); }
// Piloto de teste: prova que toda descida gerada tem saída.
function piloto() {
  if (J.voo) return cl(-J.u, -1, 1); const perto = segs.flatMap(s => s.obs).filter(o => { const v = o.t === 'vem' ? 1.35 : 1; return !o.ok && o.s > J.S - 2.5 && o.s < J.S + J.vel * 1.35 * v; }), fr = (J.i + 1) * TAM, g = !ultimo() && passagem(J.i) === 'vao' ? tamVao(J.i) : 0; if (perto.some(o => o.t === 'baixo' && o.s - J.S < J.vel * .27 + 1 && o.s > J.S)) pula(); if (g) { const d = fr - g / 2 - J.S; if (d > 0 && d < J.vel * .10 + 1) pula(); } const alt = perto.filter(o => o.t !== 'baixo'); let mel = 0, nota = 1e9;
  for (let x = -J.larg + .2; x <= J.larg; x += .4) { let n = abs(x - J.u) * .5 + abs(x) * .06; for (const o of alt) { const c = o.an ? o.u0 : o.u, z = medida(o.n).w * o.e + 1.35 + (o.an || 0), l = abs(c - x), dd = max(0, o.s - J.S); if (l < z) n += (z - l) * 60 / (1 + dd * .09); if ((c - J.u) * (c - x) < 0 && dd < 9) n += 60; } if (n < nota) { nota = n; mel = x; } } return cl((mel - J.u) * 1.3, -1, 1);
}
// ---- pausa
function pausa() { if (J.modo !== 'jogo' || (J.pausa && J.conta <= 0)) return; J.pausa = true; J.conta = 0; $('#conta').hidden = true; $('#pausa').hidden = false; $('#bpausa').hidden = true; $('#bt').hidden = false; som.dorme(true); for (const k in tec) tec[k] = 0; J.dir = 0; J.alvo = null; dedos.clear(); $('#pcont').focus({ preventScroll: true }); }
function continua() { if (!J.pausa || J.conta > 0) return; $('#pausa').hidden = true; $('#bt').hidden = true; J.conta = 3; $('#conta').hidden = false; $('#conta').textContent = 3; document.activeElement?.blur?.(); }

// ---- menu e loja: a paisagem atrás é o primeiro mundo da fase escolhida, e troca se transformando
let menuA = null, menuW = null, idx = { fases: B.fase, pers: PERSONAGENS.findIndex(p => p.id === B.pers), esc: ESCORREGADORES.findIndex(p => p.id === B.esc) };
const lista = () => J.aba === 'fases' ? FASES : J.aba === 'pers' ? PERSONAGENS : ESCORREGADORES;
function cenario(f) { const W = MUNDOS[FASES[f].mundos[0]]; if (menuW === W && segs.length) return; menuA = menuW || W; menuW = W; segs.forEach(some); J.seq = [W]; J.f = f; segs = [montar(0, menuA, W, false)]; J.menuT = menuA === W ? 1 : 0; som.musica(FASES[f].id, .92); som.animo(.42); som.cena(W.amb, 1.4); som.invertido(!!W.inv); }
function menu() { if (J.moedas > (J.pagas || 0)) credita(); J.moedas = 0; som.dorme(false); $('#pausa').hidden = true; $('#conta').hidden = true; $('#bpausa').hidden = true; $('#bt').hidden = false; $('#fim').inert = true; J.pausa = false; J.pod = {}; hudPod(); eu.escudo(false, false, 0); U.uVao.value.set(0, 0); U.uFimSeg.value = 0; U.uNeve.value = 0; J.rolo = 0; J.caiu = false; Object.assign(J, { modo: 'menu', S: 0, i: 0, u: 0, vu: 0, h: 0, ar: false, voo: false, pagas: 0, fimT: 0 }); menuW = null; segs.forEach(some); segs = []; gotas.limpa(); eu.amassa(0); eu.g.visible = true; eu.g.scale.setScalar(1); U.uRastro.value.fill(0); U.uVel.value = 0; cargas.g.visible = false; $('#fim').classList.remove('v'); $('#hud').classList.remove('v'); $('#menu').hidden = false; idx.fases = B.fase; cenario(B.fase); aba('fases'); }
function aba(a) { J.aba = a; document.querySelectorAll('#abas button').forEach(b => b.setAttribute('aria-selected', b.dataset.a === a)); $('#menu').classList.toggle('loja', a !== 'fases'); if (a !== 'pers') { idx.pers = PERSONAGENS.findIndex(p => p.id === B.pers); eu.vestir(B.pers); } if (a !== 'esc') { idx.esc = ESCORREGADORES.findIndex(p => p.id === B.esc); eu.usar(B.esc); } pinta(); }
function anda(n) { const l = lista(); idx[J.aba] = (idx[J.aba] + n + l.length) % l.length; const o = l[idx[J.aba]]; if (J.aba === 'fases') cenario(idx.fases); else if (J.aba === 'pers') eu.vestir(o.id); else eu.usar(o.id); J.pop = 1; pinta(); }
function pinta() {
  const o = lista()[idx[J.aba]], b = $('#go'); $('#cart').textContent = B.moedas; $('#oq').textContent = o[L]; const e = $('#est'); e.hidden = J.aba !== 'fases'; b.className = 'go'; b.disabled = false; $('#pts').replaceChildren(...lista().map((_, i) => Object.assign(document.createElement('i'), { className: i === idx[J.aba] ? 'on' : '' })));
  if (J.aba === 'fases') { const n = B.est[o.id] || 0; e.replaceChildren(...[0, 1, 2].map(i => Object.assign(document.createElement('i'), { className: i < n ? 'on' : '' }))); e.setAttribute('aria-label', n + '/3'); $('#desc').textContent = o['f' + L]; if (aberta(idx.fases)) b.textContent = T.go; else { b.textContent = T.tranca(FASES[idx.fases - 1][L]); b.disabled = true; } }
  else { $('#desc').textContent = o['d' + L] || (o.real ? T.breveD : ''); const usa = (J.aba === 'pers' ? B.pers : B.esc) === o.id; if (o.real) { b.textContent = `${o.real} · ${T.breve}`; b.disabled = true; } else if (usa) { b.textContent = T.usando; b.disabled = true; } else if (B.tem.has(o.id)) b.textContent = T.usar; else if (B.moedas >= o.preco) b.textContent = J.conf === o.id && performance.now() - J.confT < 3500 ? T.confirma(o.preco) : T.comprar(o.preco); else { b.textContent = T.falta(o.preco - B.moedas); b.disabled = true; } }
}
function acao() { liga(); const o = lista()[idx[J.aba]]; if (J.aba === 'fases') { if (aberta(idx.fases)) comeca(idx.fases); return; } if (!B.tem.has(o.id)) { if (o.real || B.moedas < o.preco) return; if (J.conf === o.id && performance.now() - J.confT < 350) return; if (J.conf !== o.id || performance.now() - J.confT > 3500) { J.conf = o.id; J.confT = performance.now(); pinta(); setTimeout(() => { if (J.modo === 'menu') pinta(); }, 3600); return; } J.conf = ''; B.moedas -= o.preco; B.tem.add(o.id); som.compra(); J.pop = 1.6; } B[J.aba === 'pers' ? 'pers' : 'esc'] = o.id; salva(); pinta(); }
function passoMenu(dt) {
  J.menuT = min(1, J.menuT + dt / 1.5); const t = sua(J.menuT); U.uFrente.value = lerp(250, -40, J.menuT); U.uIri.value = J.menuT < 1 && !calmo ? 1 : 0; mistura(menuA, menuW, t, -70, 0); J.rolo = lerp(menuA.inv, menuW.inv, t) * PI; clima.passo(lerp(+(menuA.clima === 'chuva'), +(menuW.clima === 'chuva'), t)); for (const s of segs) for (const o of s.m) o.userData.m.value = J.menuT < 1 ? -1 : 1; J.pop = max(0, (J.pop || 0) - dt * 2.5); gotas.passo(dt);
  const loja = J.aba !== 'fases', p = loja ? sin(J.pop * PI) * .22 : 0; J.loja = ap(J.loja || 0, loja ? 1 : 0, 5, dt); dobra(0, .06 + sin(J.tempo * 1.4) * .04, 0, eu.g.position); J.volta = loja ? (J.volta || 0) + dt * .8 : ap(((J.volta || 0) + PI) % (2 * PI) - PI, 0, 5, dt); eu.g.rotation.set(sin(J.tempo * 1.1) * .03, J.volta + J.loja * 2.5, sin(J.tempo * .9) * .04, 'ZYX'); eu.g.scale.set(1 + p, 1 - p * .6, 1 + p); eu.passo(J.tempo, dt, { vel: .16 }); sombra(0, 0, true);
  const ret = cam.aspect < .8, q = J.tempo * .12, l = J.loja; dobra(sin(q) * 1.5 * (1 - l), lerp(2.6, 2.1, l), -lerp(ret ? 9.2 : 7.4, ret ? 7.6 : 5.6, l), cam.position); dobra(0, ret ? lerp(-.1, -.55, l) : lerp(-.55, -.45, l), 3 - l * 2.4, v2); { const rr = J.rolo * (1 - l); cam.up.set(-sin(rr), cos(rr), 0); } cam.lookAt(v2); cam.fov = ret ? 58 : 50; cam.updateProjectionMatrix();
}

// ---- entrada
let ini = false; function liga() { if (!ini) { ini = true; try { som.iniciar(); som.ligar(comSom); } catch {} } }
addEventListener('pointerdown', liga, { capture: true }); addEventListener('keydown', liga, { capture: true });
const tec = {}, lado = () => J.dir = (tec.ArrowRight || tec.KeyD ? 1 : 0) - (tec.ArrowLeft || tec.KeyA ? 1 : 0);
addEventListener('keydown', e => {
  const bt = e.target.closest?.('button'); if (bt && (e.code === 'Space' || e.code === 'Enter')) { if (J.modo === 'menu' || J.pausa || $('#fim').classList.contains('v')) { if (e.repeat || (J.abriu && performance.now() - J.abriu < 700)) e.preventDefault(); return; } } if (['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault(); if (e.repeat) return; if (J.pausa) { const sai = e.code === 'Escape' || e.code === 'KeyP'; if (J.conta > 0) { if (sai) pausa(); else { tec[e.code] = 1; J.alvo = null; lado(); } } else if (sai || e.code === 'Space' || e.code === 'Enter') continua(); else { tec[e.code] = 1; lado(); } return; } tec[e.code] = 1; J.alvo = null; lado(); const ok = ['Space', 'ArrowUp', 'KeyW', 'Enter'].includes(e.code);
  if (J.modo === 'menu') { if (e.code === 'ArrowLeft') anda(-1); else if (e.code === 'ArrowRight') anda(1); else if (ok && !$('#go').disabled) acao(); } else if (J.modo === 'jogo') { if (ok) pula(); else if (e.code === 'Escape' || e.code === 'KeyP') pausa(); } else if (ok && $('#fim').classList.contains('v') && performance.now() - J.abriu > 700) J.acao.click();
});
addEventListener('keyup', e => { if (e.target.closest?.('button') && e.code === 'Space' && J.abriu && performance.now() - J.abriu < 700) e.preventDefault(); tec[e.code] = 0; lado(); }); addEventListener('blur', () => { for (const k in tec) tec[k] = 0; J.dir = 0; if (!J.piloto) pausa(); });
// Toque: a bacia vai para onde o dedo vai. Deslizar para cima, tocar rápido ou usar o outro dedo faz pular.
const dedos = new Map(); tela.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button) return; if (J.modo === 'jogo' && [...dedos.values()].some(x => !x.outro)) { dedos.set(e.pointerId, { outro: 1 }); pula(); return; } dedos.set(e.pointerId, { x: e.clientX, x0: e.clientX, y: e.clientY, t: performance.now(), m: 0, u: J.u }); try { tela.setPointerCapture(e.pointerId); } catch {} });
tela.addEventListener('pointermove', e => { const d = dedos.get(e.pointerId); if (!d || d.outro) return; d.m = max(d.m, abs(e.clientX - d.x0), abs(e.clientY - d.y0 || 0)); if (J.modo !== 'jogo' || J.pausa) { d.x = e.clientX; d.y = e.clientY; return; } const l = e.getCoalescedEvents?.() || [], q = l.length ? l[l.length - 1] : e, px = q.clientX - d.x; d.x = q.clientX; const ganho = J.larg * 2 / min(innerWidth * .52, 330); if (d.m > 5) { J.alvo = cl((J.alvo ?? J.u) + px * ganho, -J.larg, J.larg); } if (d.y - q.clientY > 30 && !d.p) { d.p = 1; pula(); } if (q.clientY > d.y) d.y = q.clientY; if (d.p && d.y - q.clientY < 8) d.p = 0; if (d.p && q.clientY > (d.ymin ?? 1e9) + 12) { d.p = 0; d.y = q.clientY; d.ymin = undefined; } else d.ymin = min(d.ymin ?? 1e9, q.clientY); });
const solta = e => { const d = dedos.get(e.pointerId); if (!d) return; dedos.delete(e.pointerId); if (d.outro) return; const dx = e.clientX - d.x0; if (J.modo === 'menu') { if (abs(dx) > 40) anda(dx < 0 ? 1 : -1); } else if (d.m < 12 && performance.now() - d.t < 260 && e.type === 'pointerup') pula(); if (![...dedos.values()].some(x => !x.outro)) J.alvo = J.alvo === null ? null : J.u + cl(J.alvo - J.u, -.6, .6); }; tela.addEventListener('pointerup', solta); tela.addEventListener('pointercancel', solta); tela.addEventListener('contextmenu', e => e.preventDefault());
$('#go').onclick = acao; $('#ant').onclick = () => anda(-1); $('#seg').onclick = () => anda(1); $('#ant').setAttribute('aria-label', T.ant); $('#seg').setAttribute('aria-label', T.seguinte); document.querySelectorAll('#abas button').forEach(b => { b.textContent = T[b.dataset.a]; b.onclick = () => aba(b.dataset.a); });
$('#bpausa').onclick = pausa; $('#bpausa').setAttribute('aria-label', T.pausa); $('#pcont').textContent = T.cont; $('#pcont').onclick = continua; $('#pdn').textContent = T.dn; $('#pdn').onclick = () => { som.dorme(false); credita(); comeca(J.f); }; $('#pini').textContent = T.ini; $('#pini').onclick = menu; $('#pausa h2').textContent = T.pausado;
const rot = () => { $('#bsom').textContent = T.som[+comSom]; $('#bcal').textContent = T.cal[+calmo]; U.uCalmo.value = +calmo; }; $('#bsom').onclick = e => { comSom = !comSom; guarda.poe('som', comSom); if (ini) som.ligar(comSom); rot(); if (J.modo === 'menu') e.currentTarget.blur(); }; $('#bcal').onclick = e => { calmo = !calmo; guarda.poe('calmo', calmo); rot(); if (J.modo === 'menu') e.currentTarget.blur(); }; rot();

let q = min(devicePixelRatio || 1, toque ? 1.25 : 1.5); const qm = q, tam = () => { R.setPixelRatio(q); R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); U.uPx.value = q * innerHeight / 800; }; addEventListener('resize', tam); tam();
let ult = 0, soma = 0, nq = 0, manual = false; function quadro(ms) { requestAnimationFrame(quadro); if (manual) return; const dt = min(.06, (ms - ult) / 1000 || .016), real = ms - ult; ult = ms; if (document.hidden) return; const n = Math.ceil(dt / .017); for (let k = 0; k < n; k++) passo(dt / n); R.render(cena, cam);
  if (real < 200) { soma += real; if (++nq >= 36) { const m = soma / nq; if (m > 19.5 && q > .5) { q = max(.5, q * (m > 28 ? .72 : .86)); tam(); } else if (m < 12 && q < qm) { q = min(qm, q * 1.08); tam(); } soma = nq = 0; } } }
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (J.modo === 'jogo') pausa(); som.dorme(true); } else if (!J.pausa) som.dorme(false); });
menu(); requestAnimationFrame(quadro);
window.__pular = (f = 1, m = 1) => { comeca(cl(f - 1, 0, NF - 1), m - 1); return J.i; };
window.__teste = { J, B, FASES, MUNDOS, som, medida, molde, get segs() { return segs; }, passo(s) { manual = true; for (let i = 0; i < s * 60; i++) passo(1 / 60); R.render(cena, cam); }, ate(b) { manual = true; let k = 0; const i = J.i; while (k++ < 9000 && J.i === i && J.S - (i + 1) * TAM < b && J.modo === 'jogo') { J.invul = 1; passo(1 / 60); } eu.g.visible = true; R.render(cena, cam); }, piloto(v) { J.piloto = v; }, solta() { manual = false; }, aba, anda, pinta, info: () => ({ ...R.info.render, q }) };
