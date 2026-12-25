// Toda forma do jogo nasce da mesma malha (φ, v). Por isso qualquer coisa pode virar qualquer outra coisa.
import * as THREE from 'three';
const NF = 28, NV = 20, PI = Math.PI, { sin, cos, abs, max, min, pow, sign } = Math;
const ru = (a, b) => { const f = (x, y) => { const q = sin(x * 127.1 + y * 311.7) * 43758.5453; return q - Math.floor(q); }; const i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, s = t => t * t * (3 - 2 * t); return (f(i, j) * (1 - s(u)) + f(i + 1, j) * s(u)) * (1 - s(v)) + (f(i, j + 1) * (1 - s(u)) + f(i + 1, j + 1) * s(u)) * s(v); };
// perfil: lista de [raio, altura]
const perfil = pts => v => { const x = v * (pts.length - 1), i = min(Math.floor(x), pts.length - 2), t = x - i; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t]; };
const rev = (pts, mod = () => 1) => { const p = perfil(pts); return (f, v) => { const [r, y] = p(v), m = mod(f, v, y); return [cos(f) * r * m, y, sin(f) * r * m]; }; };
const esfera = (r, y0, mod = () => 1, ey = 1) => (f, v) => { const a = v * PI, m = mod(f, a); return [sin(a) * cos(f) * r * m, y0 - cos(a) * r * ey * m, sin(a) * sin(f) * r * m]; };
const quad = f => 1 / max(abs(cos(f)), abs(sin(f)));       // círculo vira quadrado
const lados = n => f => { const a = 2 * PI / n; return cos(PI / n) / cos(((f % a) + a) % a - PI / n); };
export const FORMAS = {
  asteroide: esfera(1.25, 1.15, (f, a) => .72 + .5 * ru(cos(f) * sin(a) * 2.2 + 9, cos(a) * 2.2 + sin(f) * sin(a) * 2 + 9)),
  rocha: rev([[1.3, 0], [1.25, .4], [.95, .9], [1.1, 1.3], [.8, 1.9], [.55, 2.3], [0, 2.4]], (f, v) => .8 + .35 * ru(cos(f) * 1.6 + 5, sin(f) * 1.6 + v * 4)),
  ourico: esfera(.95, 1.0, (f, a) => .72 + .85 * pow(max(0, sin(f * 7) * sin(a * 8)), 2) + .3 * pow(max(0, cos(f * 7) * cos(a * 8)), 2)),
  feno: (f, v) => { const x = (v - .5) * 2, r = 1.12 * pow(1 - pow(abs(x), 14), .5); return [x * 1.25, 1.1 + cos(f) * r, sin(f) * r]; },
  cristal: rev([[.7, 0], [.95, .5], [.75, 1.8], [.3, 2.7], [0, 3]], lados(5)),
  ameba: esfera(1.2, .95, (f, a) => 1 + .28 * sin(f * 3 + a * 2) * sin(a) + .16 * sin(f * 5 - a * 3), .8),
  plaqueta: esfera(1.05, 1.05, (f, a) => .75 + .65 * pow(max(0, cos(f * 3) * sin(a)), 3) + .5 * pow(abs(cos(a)), 6)),
  rolha: rev([[0, 0], [.78, 0], [.82, .2], [.95, 1.7], [.95, 1.95], [.88, 2.05], [0, 2.05]], (f, v) => .96 + .06 * ru(f * 4, v * 9)),
  gelo: esfera(1, .4, (f, a) => .6 + .7 * ru(cos(f) * 3 + 3, a * 3), 1.3),
  mesa: rev([[1.6, -1], [1.35, .4], [1.0, 1.0], [.92, 3.2], [1.12, 3.5], [1.05, 4], [0, 4.05]], (f, v) => .75 + .5 * ru(cos(f) * 1.5 + 3, sin(f) * 1.5 + 3) + .06 * sin(v * 60)),
  alga: (f, v) => { const y = v * 5.2, r = .42 * (1 - v * .85) * (1 + .5 * sin(v * 24)); return [cos(f) * r * 1.6 + sin(v * 5) * .7, y, sin(f) * r * .4 + cos(v * 4) * .4]; },
  arvore: rev([[.3, -.3], [.2, 1.3], [.25, 1.6], [1.25, 1.9], [1.65, 2.7], [1.35, 3.6], [.7, 4.2], [0, 4.4]], (f, v) => v < .4 ? 1 : .8 + .4 * ru(cos(f) * 2.2 + 4, sin(f) * 2.2 + v * 7)),
  cogumelo: rev([[.45, -.3], [.28, .8], [.25, 2.4], [1.5, 2.3], [1.85, 2.6], [1.5, 3.3], [.8, 3.75], [0, 3.9]]),
  flagelo: (f, v) => { const r = .2 * (1 - v * .7); return [cos(f) * r + sin(v * 9) * .5 * v, v * 4.4, sin(f) * r + cos(v * 9) * .5 * v]; },
  vilo: rev([[.7, -.3], [.5, .4], [.38, 1.2], [.45, 1.9], [.4, 2.4], [0, 2.7]], (f) => 1 + .1 * sin(f * 6)),
  bolha: esfera(1, 1.2),
  pedra: esfera(1, 0, (f, a) => .65 + .6 * ru(cos(f) * 2 + 7, a * 2.4 + sin(f))),
  balao: rev([[0, -1.7], [.32, -1.7], [.34, -1.25], [.12, -1.2], [.45, -.7], [1.05, .15], [1.15, .7], [.8, 1.3], [0, 1.55]], (f, v) => v > .5 ? .94 + .08 * abs(cos(f * 6)) : 1),
  medusa: rev([[.05, -2.2], [.35, -1.5], [.25, -.9], [.5, -.35], [1.15, -.25], [1.2, .1], [.9, .75], [0, 1.1]], (f, v) => v < .5 ? .35 + .9 * pow(abs(sin(f * 4)), 2) : 1 + .05 * sin(f * 12)),
  lampiao: rev([[0, -.7], [.55, -.7], [.6, -.6], [.78, .2], [.6, .75], [.25, .95], [0, 1]], f => .92 + .08 * abs(cos(f * 4))),
  ilha: rev([[0, -2], [.4, -1.3], [.9, -.6], [1.5, -.1], [1.6, .1], [1.1, .3], [.5, .7], [0, .85]], (f, v) => .75 + .5 * ru(cos(f) * 2 + 5, sin(f) * 2 + v * 3)),
  ribossomo: esfera(.8, 0, (f, a) => 1 + .35 * cos(a * 2 + .6) + .15 * sin(f * 4) * sin(a)),
  hemacia: (f, v) => { const a = v * PI, r = sin(a), h = .34 * (.38 + 1.5 * r * r - .95 * r * r * r * r) * -cos(a) * 1.5; return [cos(f) * r * 1.15, h, sin(f) * r * 1.15]; },
  barco: (f, v) => { const y = v * 1.5 - .5, a = cos(f), b = sin(f); if (v < .5) { const q = v * 2; return [a * (.35 + q * .95), -.5 + q * .55 + abs(a) * q * .35, b * .42 * q]; } const q = (v - .5) * 2; return [a * 1.3 * (1 - q) * (q < .25 ? .6 : .55), q < .02 ? .05 : -.1 + q * 1.35, b * .3 * (1 - q)]; },
  moeda: (f, v) => { const x = (v - .5) * 2, r = .52 * pow(1 - pow(abs(x), 6), .35); return [cos(f) * r, sin(f) * r, x * .09 * (r > .4 ? 1.5 : 1)]; },
  casa: (f, v) => { const m = quad(f) * .82; const [r, y] = perfil([[1.5, -.4], [1.5, 1.7], [1.75, 1.7], [.9, 2.7], [0, 3.1]])(v); return [cos(f) * r * m, y, sin(f) * r * m * 1.35]; },
};
const cache = {};
function dados(nome) {
  if (cache[nome]) return cache[nome];
  const fn = FORMAS[nome], p = new Float32Array((NF + 1) * (NV + 1) * 3); let n = 0;
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NF; i++) { const q = fn(i / NF * 2 * PI, j / NV); p[n++] = q[0]; p[n++] = q[1]; p[n++] = q[2]; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(INDICE); g.computeVertexNormals();
  const N = g.attributes.normal; let fora = 0; // confere se a normal aponta para fora
  let cx = 0, cy = 0, cz = 0; const T = p.length / 3; for (let i = 0; i < T; i++) { cx += p[i * 3] / T; cy += p[i * 3 + 1] / T; cz += p[i * 3 + 2] / T; }
  for (let i = 0; i < T; i++) fora += N.getX(i) * (p[i * 3] - cx) + N.getY(i) * (p[i * 3 + 1] - cy) + N.getZ(i) * (p[i * 3 + 2] - cz);
  if (fora < 0) for (let i = 0; i < N.array.length; i++) N.array[i] *= -1;
  for (let j = 0; j <= NV; j++) { const a = j * (NF + 1), b = a + NF; for (const f of ['X', 'Y', 'Z']) { const m = (N['get' + f](a) + N['get' + f](b)) / 2; N['set' + f](a, m); N['set' + f](b, m); } }
  return cache[nome] = { p, n: N.array };
}
const INDICE = (() => { const r = []; for (let j = 0; j < NV; j++) for (let i = 0; i < NF; i++) { const a = j * (NF + 1) + i, b = a + NF + 1; r.push(a, b, a + 1, b, b + 1, a + 1); } return r; })();
export function malhaMorfa(a, b) {
  const A = dados(a), B = dados(b), g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(A.p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(A.n, 3));
  g.setAttribute('pos2', new THREE.BufferAttribute(B.p, 3)); g.setAttribute('nor2', new THREE.BufferAttribute(B.n, 3)); g.setIndex(INDICE); return g;
}
// Arco sobre a pista: o expoente muda de portão (reto) para costela (redondo).
export function malhaArco() {
  const n = 40, m = 6, p = [], idx = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) p.push(i / n, j / m, 0);
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); return g;
}
