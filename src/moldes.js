// Todo objeto do jogo é uma lista de peças. Toda peça usa a mesma malha, então qualquer objeto pode virar qualquer outro.
// peça: [tipo, cor, [x, y, z] do centro, [largura, altura, fundo], [rx, ry, rz] opcional]
// tipos: caixa, cil, esf, cone, tronco (cone cortado), anel (deitado), prisma (telhado), folha (losango fino)
// cor: '#rrggbb' | '!#rrggbb' brilha no escuro | '*#rrggbb' muda de cor a cada cópia (carros, livros)
// ou forma('nome', '#base', '#topo') para as formas orgânicas de formas.js
import * as THREE from 'three';
import { FORMAS } from './formas.js';
import { PROPS_A } from './props_a.js';
import { PROPS_B } from './props_b.js';
import { PROPS_C } from './props_c.js';
const NF = 12, NV = 6, PV = (NF + 1) * (NV + 1), { PI, sin, cos, abs, max } = Math, FAIXAS = 3;
const ang = i => PI / 4 + i / NF * 2 * PI, quad = a => 1 / max(abs(cos(a)), abs(sin(a)));
const IDX = (() => { const r = []; for (let j = 0; j < NV; j++) for (let i = 0; i < NF; i++) { const a = j * (NF + 1) + i, b = a + NF + 1; r.push(a, b, a + 1, b, b + 1, a + 1); } return r; })();
// De longe a mesma peça usa menos triângulos: redondas com 6 lados, as outras com 4 (os cantos da caixa continuam no lugar).
const leve = ps => { const r = [], L = [0, 1, 3, 5, 6]; for (let j = 0; j < 4; j++) for (let i = 0; i < NF; i += ps) { const a = L[j] * (NF + 1) + i, b = L[j + 1] * (NF + 1) + i; r.push(a, b, a + ps, b, b + ps, a + ps); } return r; }, LEVE = [leve(2), leve(3)];
const LISO = { esf: 1, anel: 1 };
const PT = {
  caixa: (a, j) => { const r = [0, 1, 1, 1, 1, 1, 0][j] * .5 * quad(a); return [cos(a) * r, [-.5, -.5, -.5, 0, .5, .5, .5][j], sin(a) * r]; },
  cil: (a, j) => { const r = [0, 1, 1, 1, 1, 1, 0][j] * .5; return [cos(a) * r, [-.5, -.5, -.5, 0, .5, .5, .5][j], sin(a) * r]; },
  tronco: (a, j) => { const r = [0, 1, 1, .8, .6, .6, 0][j] * .5; return [cos(a) * r, [-.5, -.5, -.5, 0, .5, .5, .5][j], sin(a) * r]; },
  cone: (a, j) => { const r = [0, 1, 1, .66, .33, .02, 0][j] * .5; return [cos(a) * r, [-.5, -.5, -.5, -.16, .17, .5, .5][j], sin(a) * r]; },
  esf: (a, j) => { const v = j / NV * PI; return [sin(v) * cos(a) * .5, -cos(v) * .5, sin(v) * sin(a) * .5]; },
  anel: (a, j) => { const v = j / NV * 2 * PI; const r = .42 + cos(v) * .08; return [cos(a) * r, sin(v) * .5, sin(a) * r]; },
  prisma: (a, j) => { const t = [0, 1, 1, 1, 1, 1, 0][j], q = quad(a) * .5 * t, y = [-.5, -.5, -.5, 0, .5, .5, .5][j], k = j >= 4 ? 0 : j === 3 ? .5 : 1; return [cos(a) * q * k, y, sin(a) * q]; },
  folha: (a, j) => { const v = j / NV, w = sin(v * PI) * .5; return [cos(a) * w, sin(a) * .5 * sin(v * PI), v - .5]; },
};
export const forma = (nome, base, topo = base) => ({ forma: nome, base, topo });
const cor = s => { const g = s[0] === '!' ? 1 : s[0] === '*' ? -1 : 0, c = new THREE.Color(g ? s.slice(1) : s); return [c.r, c.g, c.b, g]; };
function normais(p, idx) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); return g.attributes.normal.array; }
function fora(p, n) { let c = [0, 0, 0], s = 0; const T = p.length / 3; for (let i = 0; i < p.length; i++) c[i % 3] += p[i] / T; for (let i = 0; i < p.length; i++) s += n[i] * (p[i] - c[i % 3]); if (s < 0) for (let i = 0; i < n.length; i++) n[i] *= -1; }
const feitos = {};
export function molde(nome) {
  if (feitos[nome]) return feitos[nome]; let def = PROPS_A[nome] || PROPS_B[nome] || PROPS_C[nome]; if (!def && FORMAS[nome]) def = forma(nome, '#8899aa'); if (nome === 'nada') def = [['caixa', '#888888', [0, .3, 0], [.01, .01, .01]]]; if (!def) { console.error('objeto sem molde: ' + nome); def = [['caixa', '#ff00ff', [0, 1, 0], [1.5, 2, 1.5]]]; }
  const pedacos = [];
  if (def.forma) { // forma orgânica: fatiada em faixas
    const J = NV * FAIXAS, W = NF + 1, p = new Float32Array(W * (J + 1) * 3), id = []; let k = 0; for (let j = 0; j <= J; j++) for (let i = 0; i <= NF; i++) { const q = FORMAS[def.forma](i / NF * 2 * PI, j / J); p[k++] = q[0]; p[k++] = q[1]; p[k++] = q[2]; } for (let j = 0; j < J; j++) for (let i = 0; i < NF; i++) { const a = j * W + i, b = a + W; id.push(a, b, a + 1, b, b + 1, a + 1); }
    const n = normais(p, id); fora(p, n); for (let j = 0; j <= J; j++) { const a = j * W * 3, b = a + NF * 3; for (let e = 0; e < 3; e++) { const m = (n[a + e] + n[b + e]) / 2; n[a + e] = n[b + e] = m; } } const A = cor(def.base), B = cor(def.topo);
    for (let f = 0; f < FAIXAS; f++) { const o = f * NV * W, c = new Float32Array(PV * 4); for (let i = 0; i < PV; i++) { const t = (Math.floor(i / W) + f * NV) / J; for (let e = 0; e < 4; e++) c[i * 4 + e] = A[e] + (B[e] - A[e]) * t; } pedacos.push({ p: p.slice(o * 3, (o + PV) * 3), n: n.slice(o * 3, (o + PV) * 3), c, f: 0 }); }
  } else for (const [t, co, o, s, r] of def) {
    const p = new Float32Array(PV * 3), E = new THREE.Euler(...(r || [0, 0, 0])), v = new THREE.Vector3(); let k = 0; const fn = PT[t]; if (!fn) { console.error('tipo de peça desconhecido ' + t + ' em ' + nome); continue; }
    for (let j = 0; j <= NV; j++) for (let i = 0; i <= NF; i++) { const q = fn(ang(i), j); v.set(q[0] * s[0], q[1] * s[1], q[2] * s[2]).applyEuler(E); p[k++] = v.x + o[0]; p[k++] = v.y + o[1]; p[k++] = v.z + o[2]; }
    const n = normais(p, IDX); fora(p, n); const C = cor(co), c = new Float32Array(PV * 4); for (let i = 0; i < PV; i++) c.set(C, i * 4); pedacos.push({ p, n, c, f: LISO[t] ? 0 : 1 });
  }
  return feitos[nome] = pedacos;
}
const pares = {};
export function malhaPar(a, b) {
  const ch = a + '>' + b; let d = pares[ch];
  if (!d) { const A = molde(a), B = molde(b), N = max(A.length, B.length), V = N * PV; d = { p: new Float32Array(V * 3), n: new Float32Array(V * 3), c: new Float32Array(V * 4), p2: new Float32Array(V * 3), n2: new Float32Array(V * 3), c2: new Float32Array(V * 4), f: new Float32Array(V * 2), idx: new Uint32Array(N * IDX.length) };
    const poe = (L, i, p, n, c, fo) => { const q = L[i], ref = q || L[i % L.length]; const m = [0, 0, 0]; if (!q) for (let k = 0; k < PV * 3; k++) m[k % 3] += ref.p[k] / PV; for (let k = 0; k < PV * 3; k++) { p[i * PV * 3 + k] = q ? q.p[k] : m[k % 3]; n[i * PV * 3 + k] = ref.n[k]; } c.set(ref.c, i * PV * 4); for (let k = 0; k < PV; k++) d.f[(i * PV + k) * 2 + fo] = ref.f; };
    for (let i = 0; i < N; i++) { poe(A, i, d.p, d.n, d.c, 0); poe(B, i, d.p2, d.n2, d.c2, 1); for (let k = 0; k < IDX.length; k++) d.idx[i * IDX.length + k] = IDX[k] + i * PV; } { const q = []; for (let i = 0; i < N; i++) { const f = (B[i] || A[i]).f || (A[i] || B[i]).f; for (const k of LEVE[f ? 1 : 0]) q.push(k + i * PV); } d.longe = new Uint32Array(q); } pares[ch] = d; }
  const g = new THREE.InstancedBufferGeometry(), at = (n, v, k) => g.setAttribute(n, new THREE.BufferAttribute(v, k)); at('position', d.p, 3); at('normal', d.n, 3); at('cA', d.c, 4); at('pos2', d.p2, 3); at('nor2', d.n2, 3); at('cB', d.c2, 4); at('aF', d.f, 2); const perto = new THREE.BufferAttribute(d.idx, 1), longe = new THREE.BufferAttribute(d.longe, 1); g.setIndex(perto); g.userData = { perto, longe }; return g;
}
