// Todo objeto do jogo é uma lista de peças. Toda peça usa a mesma malha, então qualquer objeto pode virar qualquer outro.
// peça: [tipo, cor, [x, y, z] do centro, [largura, altura, fundo], [rx, ry, rz] opcional]
// tipos: caixa, cil, esf, cone, tronco (cone cortado), anel (deitado), prisma (telhado), folha (losango fino), palma (folha comprida e recortada, de (0,0,0) para +z), tufo (casca de folhas em volta de uma bola), capim (tufo de grama)
// cor: '#rrggbb' | '!#rrggbb' brilha no escuro | '*#rrggbb' muda de cor a cada cópia (carros, livros)
// ou forma('nome', '#base', '#topo') para as formas orgânicas de formas.js
import * as THREE from 'three';
import { FORMAS } from './formas.js';
import { PROPS_F } from './fases_f.js';
import { PROPS_G } from './fases_g.js';
import { PROPS_H } from './fases_h.js';
import { PROPS_I } from './fases_i.js';
import { PROPS_A } from './props_a.js';
import { PROPS_B } from './props_b.js';
import { PROPS_C } from './props_c.js';
import { PROPS_P, FORMAS_P } from './props_p.js';
import { PROPS_J } from './fases_j.js';
import { PROPS_K } from './fases_k.js';
import { PROPS_12 } from './props_12.js';
import { PROPS_D } from './fases_d.js';
import { PROPS_E } from './fases_e.js';
const NF = 16, NV = 8, PV = (NF + 1) * (NV + 1), { PI, sin, cos, abs, max, min, sign, hypot } = Math, FAIXAS = 3;
const grade = (cols, rows) => { const r = []; for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < NF; i += cols) { const a = rows[j] * (NF + 1) + i, b = rows[j + 1] * (NF + 1) + i; r.push(a, b, a + cols, b, b + cols, a + cols); } return r; };
// três níveis de detalhe: de perto a quina é redonda de verdade; de longe sobram os cantos
const CARTAS = Math.floor(PV / 4), SOLTAS = Array.from({ length: CARTAS }, (_, i) => [0, 1, 2, 2, 1, 3].map(k => i * 4 + k)).flat();
const TODAS = [0, 1, 2, 3, 4, 5, 6, 7, 8], NIVEL = [[grade(1, TODAS), grade(1, TODAS)], [grade(2, [0, 1, 3, 4, 5, 7, 8]), grade(4, [0, 1, 3, 5, 7, 8])], [grade(2, [0, 2, 4, 6, 8]), grade(4, [0, 3, 5, 8])], [grade(4, [0, 2, 4, 6, 8]), grade(4, [0, 4, 8])], [grade(1, [0, 3, 5, 8]), grade(1, [0, 3, 5, 8])]];
const IDX = NIVEL[0][0], ang = i => PI / 4 + i / NF * 2 * PI, quad = a => 1 / max(abs(cos(a)), abs(sin(a)));
// materiais: a textura de cada um está em texturas.js, na mesma ordem
export const MAT = { liso: 0, madeira: 1, casca: 2, pedra: 3, reboco: 4, tijolo: 5, tecido: 6, vidro: 7, metal: 8, mato: 9, asfalto: 10, areia: 11, pele: 12, neve: 13, mosaico: 14, folha: 15, palma: 16, capim: 17 };
const D = Math.SQRT1_2;
// cada peça devolve ponto e normal, já em metros, com a quina arredondada em b metros
const ANEL_Q = i => { const q = Math.floor((i % NF) / 4), r = (i % NF) % 4, c = [[1, 1], [-1, 1], [-1, -1], [1, -1]], A = c[q], B = c[(q + 1) % 4]; return [A, B, r]; };
const quina = (i, X, Z, b) => { const [A, B, r] = ANEL_Q(i), n = [B[0] === A[0] ? A[0] : 0, B[1] === A[1] ? A[1] : 0]; // lado entre os cantos A e B
  if (r === 0) return [A[0] * (X - b + b * D), A[1] * (Z - b + b * D), A[0] * D, A[1] * D]; const lado = n[0] ? 0 : 1, f = r === 2 ? 0 : 1, C = r === 3 ? B : A; return lado ? [C[0] * (X - b) * f, n[1] * Z, 0, n[1]] : [n[0] * X, C[1] * (Z - b) * f, n[0], 0]; };
const PT = {
  caixa: (i, j, s) => { const w = abs(s[0]) / 2, h = s[1] / 2, d = abs(s[2]) / 2, b = min(.13, w * .5, abs(h) * .5, d * .5), y = [-1, -1, -1, -1, 0, 1, 1, 1, 1][j], e = [w + d, b, b * (1 - D), 0, 0, 0, b * (1 - D), b, w + d][j], up = [1, 1, D, 0, 0, 0, D, 1, 1][j] * y, la = [0, 0, D, 1, 1, 1, D, 0, 0][j], H = sign(h) * [abs(h), abs(h), abs(h) - b * (1 - D), abs(h) - b, 0, abs(h) - b, abs(h) - b * (1 - D), abs(h), abs(h)][j] * (y || 1); const q = quina(i, w, d, b); const k = j === 0 || j === 8 ? [0, 0] : [q[0] * (w - e) / w, q[1] * (d - e) / d]; return [k[0], H, k[1], q[2] * la, up * sign(h), q[3] * la]; },
  cil: (i, j, s) => redondo(i, j, s, 1), tronco: (i, j, s) => redondo(i, j, s, .6),
  cone: (i, j, s) => { const a = ang(i), v = [0, 1, 1, .84, .64, .44, .22, .04, 0][j], y = [-.5, -.5, -.46, -.34, -.14, .06, .28, .47, .5][j], r = v * .5, n = j < 2 ? [0, -1, 0] : [cos(a) / abs(s[0]), .5 / abs(s[1]), sin(a) / abs(s[2])], l = hypot(...n); return [cos(a) * r * s[0], y * s[1], sin(a) * r * s[2], n[0] / l, n[1] / l * sign(s[1]), n[2] / l]; },
  esf: (i, j, s) => { const a = ang(i), v = j / NV * PI, x = sin(v) * cos(a), y = -cos(v), z = sin(v) * sin(a), n = [x / s[0], y / s[1], z / s[2]], l = hypot(...n); return [x * s[0] / 2, y * s[1] / 2, z * s[2] / 2, n[0] / l, n[1] / l, n[2] / l]; },
  anel: (i, j, s) => { const a = ang(i), v = j / NV * 2 * PI, r = .42 + cos(v) * .08; return [cos(a) * r * s[0], sin(v) * .5 * s[1], sin(a) * r * s[2], cos(v) * cos(a), sin(v), cos(v) * sin(a)]; },
  prisma: (i, j, s) => { const a = ang(i), t = [0, 1, 1, 1, 1, 1, 1, 1, 0][j], q = quad(a) * .5 * t, y = [-.5, -.5, -.5, -.25, 0, .25, .5, .5, .5][j], k = .5 - y; return [cos(a) * q * k * s[0], y * s[1], sin(a) * q * s[2], 0, 0, 0]; },
  folha: (i, j, s) => { const a = ang(i), v = j / NV, w = sin(v * PI) * .5; return [cos(a) * w * s[0], sin(a) * .5 * sin(v * PI) * s[1], (v - .5) * s[2], 0, 0, 0]; },
  // folha comprida que cai com o próprio peso: s = [largura, queda, comprimento]
  palma: (i, j, s) => { const v = i / NF, x = (j / NV - .5) * 2, w = s[0] * .5 * min(1, v * 5 + .15) * (1 - v * v * v * .55), y = s[1] * (v * .55 - v * v * 1.55), V = -abs(x) * abs(x) * .28 * s[0]; return [x * w, y + V, v * s[2] * (1 - .16 * v), 0, 0, 0]; },
};
Object.assign(PT, FORMAS_P); // chapas que acompanham rampa e plataforma, e a pedra lapidada: props_p.js
const redondo = (i, j, s, topo) => { const a = ang(i), y = [-1, -1, -1, -1, 0, 1, 1, 1, 1][j], hh = abs(s[1]) / 2, b = min(.10, abs(s[0]) * .22, hh * .5, abs(s[2]) * .22), up = [1, 1, D, 0, 0, 0, D, 1, 1][j] * y, la = [0, 0, D, 1, 1, 1, D, 0, 0][j], e = [9, b, b * (1 - D), 0, 0, 0, b * (1 - D), b, 9][j], Y = [hh, hh, hh - b * (1 - D), hh - b, 0, hh - b, hh - b * (1 - D), hh, hh][j] * (y || 1), t = 1 + (topo - 1) * (Y / hh * .5 + .5), q = j === 0 || j === 8 ? 0 : 1, X = max(0, abs(s[0]) / 2 * t - e) * q, Z = max(0, abs(s[2]) / 2 * t - e) * q; const nx = cos(a) / abs(s[0]), nz = sin(a) / abs(s[2]), l = hypot(nx, nz) || 1; return [cos(a) * X, Y * sign(s[1]), sin(a) * Z, nx / l * la, up * sign(s[1]), nz / l * la]; };
// ---- de que é feita cada peça
const E1 = t => new Set(t.split(' ')), ROCHA = E1('pedra_serra lanterna_pedra mureta_most ciprestes_ilha monges_pedra mosteiro_alto pico_nevoa portao_most porta_matriz porta_nave pilar_nave nicho_velas porta_cripta pilar_cripta urna_pedra coluna_quebrada laje_solta capitel_cai campanario torre_longe parapeito_sinos esfinge obelisco colosso_sentado pilono piramide_longe templo_nilo porta_piramide parede_hiero teto_piramide bola_pedra_g bloco_caido bloco_hiero pedra_runa paredao_fiorde coluna_anao forno_rosto pedra_areia monte_deserto muro_pedra garra_basalto demonio_basalto fortaleza_ferro gargula brasa_cai portao_inferno bola_pedra degrau_solto coluna_catedral porta_catedral bloco_pedra pedra_estige harpia_pedra parede_labirinto parede_alta minotauro capim_ar_naco capim_ar_ruina capim_ar_cabeca capim_ar_pico pilar_estige guarda_estige porta_hades cascata_lava penhasco_templo monolito cupinzeiro pedra_mar espigao pedra_musgo rocha_deserto mesa_deserto estalagmite pedra_caverna pedra_neve boca_caverna pedra_coral asteroide_a rocha_lua rocha_marte mancha_solar chamine_vulcanica domo_marte'), CASA = E1('predio predio_b sobrado_bar casa_sitio portal_loja'), ARVORE = E1('coqueiro arvore_rua arvore_alta vaso_planta samambaia toco tronco_caido tronco_neve pinheiro_neve cipo raiz'), CORPO = E1('piolho espinha casca_ferida gota_suor comida_brocolis tomate vilo osso_frango espiga_milho ameba ribossomo flagelo plaqueta globulo_branco placa_gordura hemacia boca_dentes mosquito siri peixe peixe_listrado peixe_abissal agua_viva camarao ourico_mar coral_leque coral_tubo alga peixe_voador melancias cacto penca_banana gelo_anel cristais'), PANO = E1('guarda_sol pipa jangada poder_ima'), COPA = E1('arvore_rua arvore_alta casa_sitio'), LISOS = E1('nada moeda poder_ima bola_praia balao_gas labareda');
const hsl = {}; function material(nome, t, cs, s) { if (cs[0] === '!') return t === 'caixa' && CASA.has(nome) && s[0] < 3 && s[1] < 3 && s[0] > .6 && s[1] > .6 ? MAT.vidro : MAT.liso; const c = new THREE.Color(cs.replace('*', '')); c.getHSL(hsl, THREE.SRGBColorSpace); const { h, s: sa, l } = hsl, G = h * 360, vol = abs(s[0] * s[1] * s[2]);
  if (LISOS.has(nome)) return MAT.liso; if (ROCHA.has(nome)) return G > 80 && G < 150 && sa > .25 ? MAT.mato : MAT.pedra; if (nome.includes('neve') && l > .85) return MAT.neve; if (G > 80 && G < 165 && sa > .22 && ARVORE.has(nome)) return MAT.mato; if (ARVORE.has(nome) && l < .5 && G < 60) return MAT.casca; if (CORPO.has(nome)) return MAT.pele; if (PANO.has(nome) && ['cone', 'prisma', 'caixa'].includes(t) && !(G < 45 && l < .6 && sa < .6)) return MAT.tecido;
  if (t === 'caixa' && G > 185 && G < 225 && l < .42 && sa > .18 && s[1] > .3 && CASA.has(nome)) return MAT.vidro; if (CASA.has(nome)) return vol > 20 ? (nome === 'sobrado_bar' ? MAT.tijolo : MAT.reboco) : t === 'prisma' ? MAT.tijolo : MAT.reboco; if (nome === 'chale') return MAT.madeira;
  if (G > 14 && G < 44 && sa > .18 && sa < .72 && l < .66 && !cs.startsWith('*')) return MAT.madeira; if (sa < .16 && l > .28 && l < .92 && (t === 'cil' || t === 'anel')) return MAT.metal; return MAT.liso; }
export const forma = (nome, base, topo = base) => ({ forma: nome, base, topo });
const cor = s => { const g = s[0] === '!' ? 1 : s[0] === '*' ? -1 : 0, c = new THREE.Color(g ? s.slice(1) : s); return [c.r, c.g, c.b, g]; };
function normais(p, idx) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); return g.attributes.normal.array; }
function fora(p, n) { let c = [0, 0, 0], s = 0; const T = p.length / 3; for (let i = 0; i < p.length; i++) c[i % 3] += p[i] / T; for (let i = 0; i < p.length; i++) s += n[i] * (p[i] - c[i % 3]); if (s < 0) for (let i = 0; i < n.length; i++) n[i] *= -1; }
// muitas cartinhas com folha recortada. capim: em pé no chão. senão: em volta da bola, apontando para fora
let sem = 7; const al = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
function cartas(C, o, s, pe, E) { const p = new Float32Array(PV * 3), n = new Float32Array(PV * 3), l = new Float32Array(PV * 3), c = new Float32Array(PV * 4), X = new THREE.Vector3(), Y = new THREE.Vector3(), N = new THREE.Vector3(), P = new THREE.Vector3();
  for (let i = 0; i < CARTAS; i++) { let w, h, cl; if (pe) { const a = al() * 6.283, r = Math.sqrt(al()) * .5; P.set(cos(a) * r * s[0], 0, sin(a) * r * s[2]); const q = al() * 6.283; X.set(cos(q), 0, sin(q)); h = s[1] * (.65 + al() * .6); w = h * .75; Y.set((al() - .5) * .5, 1, (al() - .5) * .5).normalize(); N.set(0, 1, 0); cl = .8 + al() * .45; }
    else { const y = 1 - 2 * (i + .5) / CARTAS, r = Math.sqrt(1 - y * y), a = i * 2.39996; N.set(cos(a) * r, y, sin(a) * r); P.set(N.x * s[0] * .44, N.y * s[1] * .44, N.z * s[2] * .44); w = h = min(s[0], s[2], s[1] * 1.5) * (.40 + al() * .16); X.set(al() - .5, al() - .5, al() - .5).cross(N).normalize(); Y.crossVectors(N, X).normalize().addScaledVector(N, .55).normalize(); P.addScaledVector(Y, -h * .5); cl = (.72 + .5 * (y * .5 + .5)) * (.85 + al() * .3); }
    if (E) { P.applyEuler(E); X.applyEuler(E); Y.applyEuler(E); }
    for (let k = 0; k < 4; k++) { const u = k & 1, v = k >> 1, a = i * 4 + k; for (let e = 0; e < 3; e++) { const g = 'xyz'[e]; p[a * 3 + e] = o[e] + P[g] + X[g] * (u - .5) * w + Y[g] * v * h; n[a * 3 + e] = N[g]; } l[a * 3] = u; l[a * 3 + 1] = v; const b = pe ? .45 + .75 * v : 1; c.set([C[0] * cl * b, C[1] * cl * b, C[2] * cl * b, 0], a * 4); } }
  for (let a = CARTAS * 4; a < PV; a++) for (let e = 0; e < 3; e++) p[a * 3 + e] = p[e];
  return { p, n, c, l, ln: n, f: 0, mt: pe ? MAT.capim : MAT.folha, tp: 2 }; }
const feitos = {};
export function molde(nome) {
  if (feitos[nome]) return feitos[nome]; let def = PROPS_12[nome] || PROPS_J[nome] || PROPS_K[nome] || PROPS_A[nome] || PROPS_B[nome] || PROPS_C[nome] || PROPS_D[nome] || PROPS_E[nome] || PROPS_F[nome] || PROPS_G[nome] || PROPS_H[nome] || PROPS_I[nome] || PROPS_P[nome]; if (!def && FORMAS[nome]) def = forma(nome, '#8899aa'); if (nome === 'nada') def = [['caixa', '#888888', [0, .3, 0], [.01, .01, .01]]]; if (!def) { console.error('objeto sem molde: ' + nome); def = [['caixa', '#ff00ff', [0, 1, 0], [1.5, 2, 1.5]]]; }
  const pedacos = [];
  if (def.forma) { // forma orgânica: fatiada em faixas
    const J = NV * FAIXAS, W = NF + 1, p = new Float32Array(W * (J + 1) * 3), id = []; let k = 0; for (let j = 0; j <= J; j++) for (let i = 0; i <= NF; i++) { const q = FORMAS[def.forma](i / NF * 2 * PI, j / J); p[k++] = q[0]; p[k++] = q[1]; p[k++] = q[2]; } for (let j = 0; j < J; j++) for (let i = 0; i < NF; i++) { const a = j * W + i, b = a + W; id.push(a, b, a + 1, b, b + 1, a + 1); }
    const n = normais(p, id); fora(p, n); for (let j = 0; j <= J; j++) { const a = j * W * 3, b = a + NF * 3; for (let e = 0; e < 3; e++) { const m = (n[a + e] + n[b + e]) / 2; n[a + e] = n[b + e] = m; } } const A = cor(def.base), B = cor(def.topo);
    for (let f = 0; f < FAIXAS; f++) { const o = f * NV * W, c = new Float32Array(PV * 4); for (let i = 0; i < PV; i++) { const t = (Math.floor(i / W) + f * NV) / J; for (let e = 0; e < 4; e++) c[i * 4 + e] = A[e] + (B[e] - A[e]) * t; } pedacos.push({ p: p.slice(o * 3, (o + PV) * 3), n: n.slice(o * 3, (o + PV) * 3), c, f: 0 }); }
  } else for (const [t, co, o, s, r, mp] of def) { // mp: material escolhido na mão (opcional)
    const E = new THREE.Euler(...(r || [0, 0, 0])), v = new THREE.Vector3(), C = cor(co), verde = COPA.has(nome) && t === 'esf' && C[1] > C[0] * 1.3;
    if (t === 'capim') { pedacos.push(cartas(C, o, s, 1)); continue; }
    const fn = PT[t]; if (!fn) { console.error('tipo de peça desconhecido ' + t + ' em ' + nome); continue; }
    const p = new Float32Array(PV * 3), n = new Float32Array(PV * 3), l = new Float32Array(PV * 3), ln = new Float32Array(PV * 3), c = new Float32Array(PV * 4), z = verde ? s.map(q => q * .80) : s, mt = mp ?? (t === 'palma' ? MAT.palma : verde ? MAT.mato : material(nome, t, co, s)), deita = (mt === MAT.madeira || mt === MAT.casca) && abs(s[1]) < max(abs(s[0]), abs(s[2])) ? (abs(s[0]) >= abs(s[2]) ? 1 : 2) : 0; let k = 0;
    for (let j = 0; j <= NV; j++) for (let i = 0; i <= NF; i++, k += 3) { const q = fn(i, j, z), a = k / 3; if (t === 'palma') { l[k] = j / NV; l[k + 1] = i / NF; } else { const e = deita === 1 ? [1, 0, 2] : deita === 2 ? [0, 2, 1] : [0, 1, 2]; for (let m = 0; m < 3; m++) { l[k + m] = q[e[m]] + (m === 0 ? o[0] * .37 + o[1] * .61 : 0); ln[k + m] = q[3 + e[m]]; } } v.set(q[0], q[1], q[2]).applyEuler(E); p[k] = v.x + o[0]; p[k + 1] = v.y + o[1]; p[k + 2] = v.z + o[2]; v.set(q[3], q[4], q[5]).applyEuler(E); n[k] = v.x; n[k + 1] = v.y; n[k + 2] = v.z; const so = verde ? .55 : q[6] || 1; c.set([C[0] * so, C[1] * so, C[2] * so, C[3]], a * 4); }
    const plano = t === 'prisma' || t === 'gema'; if (plano || t === 'folha' || t === 'palma') { const m = normais(p, IDX); if (t === 'folha') fora(p, m); n.set(m); if (t === 'palma') for (let q = 1; q < n.length; q += 3) { if (n[q] < 0) { n[q - 1] *= -1; n[q] *= -1; n[q + 1] *= -1; } } if (!ln.some(q => q)) ln.set(t === 'folha' ? m.map((_, q) => q % 3 === 1 ? 1 : 0) : m); }
    pedacos.push({ p, n, c, l, ln, f: +plano, mt, tp: t === 'esf' || t === 'anel' || t === 'cil' || t === 'tronco' || t === 'cone' || t === 'folha' || t === 'palma' || FORMAS_P[t] ? 0 : 1 }); if (verde) pedacos.push(cartas(C, o, s, 0, E));
  }
  for (const q of pedacos) { q.l ??= q.p; q.ln ??= q.n; q.mt ??= nome.startsWith('poder') || LISOS.has(nome) ? 0 : ROCHA.has(nome) || nome.startsWith('rocha') || nome.startsWith('asteroide') ? MAT.pedra : MAT.pele; q.tp ??= 0; }
  return feitos[nome] = pedacos;
}
const pares = {};
export function malhaPar(a, b) {
  const ch = a + '>' + b; let d = pares[ch];
  if (!d) { const A = molde(a), B = molde(b), T = b === 'nada' ? A : B, N = max(A.length, B.length), V = N * PV; d = { p: new Float32Array(V * 3), n: new Float32Array(V * 3), c: new Float32Array(V * 4), p2: new Float32Array(V * 3), n2: new Float32Array(V * 3), c2: new Float32Array(V * 4), f: new Float32Array(V * 3), l: new Float32Array(V * 3), ln: new Int8Array(V * 4), nv: [] };
    const poe = (L, i, p, n, c, fo) => { const q = L[i], ref = q || L[i % L.length]; const m = [0, 0, 0]; if (!q) for (let k = 0; k < PV * 3; k++) m[k % 3] += ref.p[k] / PV; for (let k = 0; k < PV * 3; k++) { p[i * PV * 3 + k] = q ? q.p[k] : m[k % 3]; n[i * PV * 3 + k] = ref.n[k]; } c.set(ref.c, i * PV * 4); for (let k = 0; k < PV; k++) d.f[(i * PV + k) * 3 + fo] = ref.f; };
    for (let i = 0; i < N; i++) { poe(A, i, d.p, d.n, d.c, 0); poe(B, i, d.p2, d.n2, d.c2, 1); const q = T[i] || T[i % T.length]; d.l.set(q.l, i * PV * 3); for (let k = 0; k < PV; k++) { d.f[(i * PV + k) * 3 + 2] = q.mt; for (let e = 0; e < 3; e++) d.ln[(i * PV + k) * 4 + e] = q.ln[k * 3 + e] * 127; } }
    for (const nv of NIVEL) { const q = []; for (let i = 0; i < N; i++) { const t = (T[i] || T[i % T.length]).tp; for (const k of t === 2 ? SOLTAS : nv[t]) q.push(k + i * PV); } d.nv.push(new THREE.BufferAttribute(new Uint32Array(q), 1)); } pares[ch] = d; }
  const g = new THREE.InstancedBufferGeometry(), at = (n, v, k, u) => g.setAttribute(n, (d.at ??= {})[n] ??= new THREE.BufferAttribute(v, k, u)); // os mesmos dados servem a todas as cópias
  at('position', d.p, 3); at('normal', d.n, 3); at('cA', d.c, 4); at('pos2', d.p2, 3); at('nor2', d.n2, 3); at('cB', d.c2, 4); at('aF', d.f, 3); at('aL', d.l, 3); at('aN', d.ln, 4, true); g.userData.nv = d.nv; g.setIndex(d.nv[0]); return g;
}
