// Toda forma do jogo nasce da mesma malha (φ, v). Por isso qualquer coisa pode virar qualquer outra coisa.
import * as THREE from 'three';
const NF = 24, NV = 18, PI = Math.PI, { sin, cos, abs, max, min, pow, sign } = Math;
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
  chama: (f, v) => { const r = .75 * sin(PI * pow(v, .55)) * (1 - v * .35); return [cos(f) * r + sin(v * 6) * .3 * v, v * 3.4 - .2, sin(f) * r + cos(v * 5) * .2 * v]; },
  estrelinha: esfera(.7, 0, (f, a) => .55 + 1.0 * pow(max(0, cos(f * 2) * sin(a)), 5) + .9 * pow(abs(cos(a)), 14)),
  fio: (f, v) => { const y = v * 15 - .5, r = .3 * (1 - v * .75); return [cos(f) * r + v * v * 5.5, y - v * v * 3.2, sin(f) * r + sin(v * 3) * 1.2]; },
  pelo: (f, v) => { const y = v * 4.4 - .3, r = .11 * (1 - v * .85); return [cos(f) * r + v * v * 2, y - v * v * .9, sin(f) * r]; },
  piolho: (f, v) => { const a = v * PI, x = cos(a), g = .55 + .45 * pow(abs(sin(a * 1.5)), .7); const p = pow(max(0, abs(sin(f)) - .25), 2) * pow(abs(sin(a * 4)), 2) * 1.2 * (v > .2 && v < .8 ? 1 : 0); const r = sin(a) * g * (.85 + p); return [sin(f) * r * 1.15, .75 + cos(f) * r * .8, x * 1.35]; },
  caspa: esfera(.5, 0, (f, a) => .7 + .5 * ru(cos(f) * 3 + 2, a * 3), .25),
  crosta: esfera(1.35, .55, (f, a) => .75 + .45 * ru(cos(f) * 3 + 5, a * 3 + sin(f) * 3), .75),
  gota: rev([[0, -.75], [.5, -.6], [.72, -.15], [.6, .25], [.28, .75], [.08, 1.1], [0, 1.25]]),
  brocolis: rev([[.42, 0], [.32, .4], [.38, .95], [1.0, 1.05], [1.3, 1.5], [1.1, 2.0], [.6, 2.3], [0, 2.4]], (f, v) => v < .42 ? 1 : .86 + .22 * abs(sin(f * 5)) * abs(sin(v * 20))),
  pipoca: esfera(.75, 0, (f, a) => .7 + .45 * pow(abs(sin(f * 2.5) * sin(a * 2.2)), .6)),
  osso: (f, v) => { const x = (v - .5) * 2, k = pow(abs(x), 6), r = (.3 + .55 * k * (1 - pow(abs(x), 40))) * (1 + .3 * k * cos(f * 2)); return [x * 1.6, .7 + cos(f) * r, sin(f) * r]; },
  gaivota: (f, v) => { const x = (v - .5) * 2, a = abs(x), c = .36 * (1 - a * .8); return [x * 1.9, .55 * sin(a * PI * .8) - .1 + cos(f) * c * .35 * (1 + 2 * (a < .15)), sin(f) * c * (a < .15 ? 2.3 : 1)]; },
  chamine: rev([[1.2, -.6], [.8, .5], [.62, 1.6], [.75, 2.4], [.5, 3.4], [.62, 4.0], [.3, 4.0], [.2, 3.4]], (f, v) => .8 + .4 * ru(cos(f) * 2 + 3, v * 8 + sin(f))),
  barril: rev([[0, 0], [.72, 0], [.85, .25], [.98, .9], [.98, 1.1], [.85, 1.75], [.72, 2], [0, 2]], (f, v, y) => abs(y - .5) < .09 || abs(y - 1.5) < .09 ? 1.06 : 1),
  peixe: (f, v) => { const x = v * 2 - 1, c = v < .78 ? pow(sin(PI * min(1, v / .8)), .7) * .5 : .1 + (v - .78) * 2.6; return [sin(f) * c * (v < .78 ? .5 : .12), cos(f) * c, -x * 1.2]; },
  milho: (f, v) => { const y = v * 4.6 - .3, fo = pow(max(0, sin(v * 17)), 3) * pow(abs(cos(f * 1 + Math.floor(v * 2.7) * 1.3)), 3) * 1.35 * (1 - v * .4), r = .13 + fo + (v > .55 && v < .75 ? .14 : 0); return [cos(f) * r, y + fo * .5, sin(f) * r]; },
  formiga: (f, v) => { const g = v < .4 ? .8 * sin(PI * v / .4) : v < .66 ? .42 * sin(PI * (v - .4) / .26) + .08 : .55 * sin(PI * (v - .66) / .34) + .02; const p = v > .42 && v < .64 ? pow(max(0, abs(sin(f)) - .5), 1.5) * 3.4 * pow(abs(sin((v - .42) * 43)), 3) : 0; return [sin(f) * (g + p), .8 + cos(f) * g * .85 - p * .5, (v - .5) * -3.1]; },
  raiz: (f, v) => { const y = v * 3.6 - .3, r = .32 * (1 - v * .8) * (1 + .25 * sin(v * 26)); return [cos(f) * r + sin(v * 7) * .55 * v, y, sin(f) * r + cos(v * 8) * .5 * v]; },
  folha: (f, v) => { const x = (v - .5) * 2, c = .62 * (1 - x * x) * (.7 + .3 * (1 - x) / 2); return [sin(f) * c, cos(f) * .05 + abs(sin(f)) * c * .3 + x * x * .25, x * 1.15]; },
  semente: rev([[0, 0], [.45, .12], [.82, .6], [.86, 1.05], [.62, 1.7], [.25, 2.25], [0, 2.4]], f => .8 + .2 * abs(cos(f))),
  minhoca: (f, v) => { const x = (v - .5) * 3.4, r = .3 * pow(1 - pow(abs(v * 2 - 1), 8), .5) * (1 + .1 * sin(v * 60)); return [x * .8, sin(v * 9) * .5 + cos(f) * r, sin(f) * r + cos(v * 9) * .3]; },
  trovoada: esfera(1.25, 1.15, (f, a) => .75 + .38 * pow(abs(sin(f * 2.5 + 1) * sin(a * 2.5)), .5), .78),
  nuvem: esfera(1.9, .9, (f, a) => .7 + .45 * pow(abs(sin(f * 2.5) * sin(a * 3 + .5)), .5), .6),
  botao: (f, v) => { const [r, y] = perfil([[0, .25], [.55, .25], [.85, .3], [1.05, .75], [1.25, .75], [1.35, .4], [1.3, .1], [0, .05]])(v); const fu = v < .1 ? .0 : 0; return [cos(f) * r, (y + .1) * 1.6 + fu, sin(f) * r]; },
  almofada: (f, v) => { const a = v * PI, m = pow(quad(f), .85), s2 = pow(sin(a), .6); return [cos(f) * s2 * 1.35 * m, 1.35 + sin(f) * s2 * 1.35 * m, -cos(a) * .55]; },
  prendedor: (f, v) => { const m = quad(f), y = v * 2.7, s1 = cos(f) >= 0 ? 1 : -1, ab = .16 + .4 * pow(1 - v, 1.3) + (v > .62 ? (v - .62) * .5 : 0); return [cos(f) * .24 * m + s1 * ab, y, sin(f) * .34 * m * (v > .52 && v < .66 ? 1.45 : 1)]; },
  espuma: (f, v) => { const n = 3, q = min(v * n, 2.999), i = Math.floor(q), t = q - i, R = [1.25, .95, .6][i], y0 = [.7, 1.9, 2.8][i]; return [sin(PI * (.12 + t * .76)) * cos(f) * R, y0 - cos(PI * (.12 + t * .76)) * R * .85, sin(PI * (.12 + t * .76)) * sin(f) * R]; },
  meia: (f, v) => { const dobra = .58; let y, z, ty, tz, r = .46; if (v < dobra) { const t = v / dobra; y = 3.3 - t * 2.5; z = 0; ty = -1; tz = 0; r = .5 - t * .06 + (t < .12 ? .08 : 0); } else { const t = (v - dobra) / (1 - dobra), a = min(1, t * 2.4) * PI / 2; ty = -cos(a); tz = -sin(a); y = .8 - sin(a) * .36; z = -(1 - cos(a)) * .4 - max(0, t - .4) * 2.1; r = t > .72 ? .46 * pow(max(0, 1 - pow((t - .72) / .28, 2)), .5) : .46; } return [cos(f) * r, y + sin(f) * r * -tz, z + sin(f) * r * ty]; },
  novelo: esfera(1.2, 1.15, (f, a) => 1 + .06 * sin(f * 2 + a * 16) * (sin(f * 3) > 0 ? 1 : 0) + .06 * sin(f * 12 - a * 5) * (sin(f * 3) > 0 ? 0 : 1)),
  concha: (f, v) => { const r = 1.1 * pow(1 - v, .9) * (1 + .2 * sin(v * 26 - f)), y = v * 2.6; return [cos(f) * r + sin(v * 3) * .15, y + .05, sin(f) * r]; },
  coluna: rev([[.7, -.3], [.7, .1], [.42, .3], [.36, 1], [.62, 1.2], [.62, 1.45], [.34, 1.7], [.42, 2.6], [.7, 2.8], [.7, 3.2], [0, 3.2]]),
  tecla: (f, v) => { const m = quad(f), [r, y] = perfil([[1, 0], [1, 1.1], [.9, 1.3], [0, 1.32]])(v); return [cos(f) * r * m * .55, y, sin(f) * r * m * 1.45 + (v > .3 ? -.12 : 0)]; },
  metronomo: (f, v) => { const m = quad(f), [r, y] = perfil([[1.3, -.2], [1.3, .3], [1.15, .4], [.45, 3.7], [.3, 4], [0, 4]])(v); return [cos(f) * r * m * .9, y, sin(f) * r * m * .9]; },
  nota: (f, v) => { if (v < .5) { const a = v * 2 * PI; return [sin(a) * cos(f) * .62, -.9 - cos(a) * .4 + sin(a) * cos(f) * .2, sin(a) * sin(f) * .42]; } const t = (v - .5) * 2, r = .075, ba = t > .82 ? (t - .82) * 4.4 : 0; return [.54 + cos(f) * r * (1 + ba * 1.5) + ba * .75, -.75 + t * 2.4 - ba * .9, sin(f) * r]; },
  poeira: esfera(1.15, 1.1, (f, a) => .68 + .5 * pow(abs(sin(f * 6 + a * 3) * sin(a * 7 + f)), 2.2) + .22 * ru(f * 2, a * 3)),
  agulha: (f, v) => { const [r, y] = perfil([[0, -.2], [.16, .5], [.4, 1.7], [.55, 1.9], [.62, 2.5], [.62, 4.2], [0, 4.3]])(v), m = v > .5 ? quad(f) : 1; return [cos(f) * r * m, y, sin(f) * r * m * (v > .5 ? 1.5 : 1)]; },
  onda: (f, v) => { const a = v * 2 * PI; return [cos(f) * (1.35 + cos(a) * .07), sin(a) * .07, sin(f) * (1.35 + cos(a) * .07)]; },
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
