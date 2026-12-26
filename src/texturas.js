// Todas as texturas são calculadas ao abrir o jogo. Nenhuma imagem é baixada.
// Canal R: claro e escuro. G e B: relevo. A: brilho, ou recorte nas folhas (15 a 17). A ordem é a de MAT em moldes.js.
import * as THREE from 'three';
const T = 256, { sin, cos, PI, floor, min, max, abs, hypot, pow } = Math, cl = (v, a = 0, b = 1) => min(b, max(a, v)), sua = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const h2 = (x, y, s) => { let h = Math.imul(x * 374761393 + y * 668265263 + s * 974711, 1274126177); h ^= h >>> 13; h = Math.imul(h, 1103515245); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
// ruído que emenda nas bordas: n = quantas células por lado
const ru = (u, v, nx, ny, s) => { const x = u * nx, y = v * ny, i = floor(x), j = floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const w = (a, n) => ((a % n) + n) % n, q = (a, b) => h2(w(a, nx), w(b, ny), s); return (q(i, j) * (1 - f) + q(i + 1, j) * f) * (1 - g) + (q(i, j + 1) * (1 - f) + q(i + 1, j + 1) * f) * g; };
const fb = (u, v, nx, ny, s) => ru(u, v, nx, ny, s) * .5 + ru(u, v, nx * 2, ny * 2, s + 1) * .28 + ru(u, v, nx * 4, ny * 4, s + 2) * .15 + ru(u, v, nx * 8, ny * 8, s + 3) * .07;
const cel = (u, v, n, s) => { const x = u * n, y = v * n, i = floor(x), j = floor(y); let a = 9, b = 9, id = 0; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const X = ((i + p) % n + n) % n, Y = ((j + q) % n + n) % n, r = hypot(i + p + .15 + .7 * h2(X, Y, s) - x, j + q + .15 + .7 * h2(X, Y, s + 9) - y); if (r < a) { b = a; a = r; id = h2(X, Y, s + 5); } else if (r < b) b = r; } return [a, b - a, id]; };
// cada receita devolve [altura, cor, brilho]
const R = [
  (u, v) => { const n = fb(u, v, 6, 6, 1); return [n * .10, .97 + n * .06, .62 - n * .1]; },
  (u, v) => { const t = floor(u * 4), f = u * 4 - t, d = h2(t, 0, 3), g = fb(u + .05 * sin(v * 2 * PI + d * 6), v, 28, 3, 11 + t), ve = pow(.5 + .5 * sin((g * 9 + d * 5) * 2 * PI), 2), ju = sua(0, .035, min(f, 1 - f)); return [ju * (.75 + ve * .12), (.72 + .24 * d + .24 * ve) * (.45 + .55 * ju), .34 * ju]; },
  (u, v) => { const n = fb(u, v, 14, 4, 21), r = abs(fb(u, v, 9, 3, 25) - .5) * 5, c = cl(r); return [c * .8 + n * .3, .42 + c * .5 + n * .25, .06]; },
  (u, v) => { const n = fb(u, v, 5, 5, 33), m = fb(u + .3 * n, v, 3, 7, 37), r = 1 - abs(m - .5) * 2, f = sua(.90, .99, r); return [n * .9 + m * .5 - f * .30, .62 + .62 * (n - .2) + .22 * (m - .5) - f * .16, .10]; },
  (u, v) => { const n = fb(u, v, 12, 12, 41), m = fb(u, v, 2, 2, 45); return [n * .30, .84 + .14 * n + .16 * (m - .4), .10]; },
  (u, v) => { const l = floor(v * 12), x = u * 6 + (l % 2) * .5, c = floor(x), f = x - c, g = v * 12 - l, ju = sua(0, .09, min(f, 1 - f)) * sua(0, .16, min(g, 1 - g)), d = h2((c + 6) % 6, l, 51), n = fb(u, v, 20, 20, 53); return [ju * .8 + n * .3, (.70 + .34 * d + .18 * (n - .5)) * ju + 1.02 * (1 - ju), .08]; },
  (u, v) => { const a = sin(u * 48 * PI), b = sin(v * 48 * PI), k = (floor(u * 48) + floor(v * 48)) % 2 ? abs(a) : abs(b), n = fb(u, v, 4, 4, 61); return [k * .35, .84 + .12 * k + .08 * n, .05]; },
  (u, v) => { const f = u * 2 % 1, g = v * 2 % 1, m = 1 - sua(.02, .035, min(f, 1 - f, g, 1 - g)), n = fb(u, v, 3, 3, 71); return [m * .8, m ? .55 + .9 * m : .80 + .35 * n, m > .5 ? .3 : 1]; },
  (u, v) => { const n = ru(u, v, 4, 90, 81) * .5 + ru(u, v, 3, 170, 82) * .5; return [n * .10, .86 + .22 * n, .85]; },
  (u, v) => { const n = fb(u, v, 24, 24, 91), m = fb(u, v, 5, 5, 95); return [n, .55 + .62 * n + .30 * (m - .5), .05]; },
  (u, v) => { const [a, , id] = cel(u, v, 26, 101), n = fb(u, v, 10, 10, 103); return [(1 - a) * .7 + n * .2, .74 + .30 * id * (1 - a) + .22 * (n - .3), .16]; },
  (u, v) => { const o = .5 + .5 * sin((v * 9 + .55 * fb(u, v, 4, 4, 111)) * 2 * PI), n = ru(u, v, 120, 120, 113); return [o * .55 + n * .12, .84 + .14 * o + .10 * (n - .5), .07]; },
  (u, v) => { const [a, b, id] = cel(u, v, 9, 121), n = fb(u, v, 6, 6, 123); const g = sua(0, 1, b); return [g * .34 + n * .5, .86 + .10 * g + .16 * (n - .4) + .03 * id, .58]; },
  (u, v) => { const n = fb(u, v, 7, 7, 131), g = h2(floor(u * T), floor(v * T), 7); return [n * .8, .93 + .10 * n + (g > .985 ? .12 : 0), .22]; },
  (u, v) => { const [, b, id] = cel(u, v, 9, 141), g = sua(.02, .11, b), n = fb(u, v, 20, 20, 143); return [g * .7 + n * .12, (.80 + .22 * id + .12 * (n - .5)) * (.42 + .58 * g), .42 * g]; },
];
function folha(g, x, y, l, w, a, t) { g.save(); g.translate(x, y); g.rotate(a); const q = g.createLinearGradient(-w, 0, w, 0); q.addColorStop(0, `rgb(${t * .72 | 0},0,0)`); q.addColorStop(.5, `rgb(${t | 0},0,0)`); q.addColorStop(1, `rgb(${t * .86 | 0},0,0)`); g.fillStyle = q; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-w, -l * .45, 0, -l); g.quadraticCurveTo(w, -l * .45, 0, 0); g.fill(); g.strokeStyle = `rgba(${min(255, t * 1.25) | 0},0,0,.6)`; g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -l * .92); g.stroke(); g.restore(); }
const DESENHO = [
  (g, r) => { for (let i = 0; i < 46; i++) { const k = i / 46, a = (r() - .5) * 2.7, R0 = 104 * (1 - k * .75); folha(g, 128 + sin(a) * R0 * .55, 214 - cos(a) * R0 * .9 + 18, 54 + r() * 26, 15 + r() * 7, a + (r() - .5) * .9, 120 + k * 110 + r() * 20); } },
  (g, r) => { // palma: nervura no meio, pontas dos lados. x = largura, y = comprimento
    for (let i = 0; i < 44; i++) { const y = 252 - i * 5.6, l = 116 * min(1, .35 + i / 9); for (const s of [-1, 1]) { g.save(); g.translate(128, y); const t = 130 + (i % 3) * 22 + r() * 30; g.fillStyle = `rgb(${t | 0},0,0)`; g.beginPath(); g.moveTo(0, 5); g.quadraticCurveTo(s * l * .5, -9 - r() * 6, s * l, -30 - r() * 14); g.quadraticCurveTo(s * l * .5, 6, 0, -3.2); g.fill(); g.restore(); } } g.fillStyle = 'rgb(235,0,0)'; g.fillRect(125, 2, 6, 254); },
  (g, r) => { for (let i = 0; i < 15; i++) { const x = 30 + i * 14, t = 110 + r() * 120, h = 130 + r() * 116, d = (r() - .5) * 74; g.fillStyle = `rgb(${t | 0},0,0)`; g.beginPath(); g.moveTo(x - 7, 256); g.quadraticCurveTo(x - 4 + d * .3, 256 - h * .6, x + d, 256 - h); g.quadraticCurveTo(x + 7 + d * .3, 256 - h * .5, x + 7, 256); g.fill(); } },
];
export function criarTexturas(aniso) {
  const n = R.length + DESENHO.length, d = new Uint8Array(T * T * 4 * n), F = [.6, 2.6, 3.2, 3, 1.4, 2.6, 1.6, 1.2, .5, 2.4, 1.8, 2, 2, 2.4, 2.6];
  R.forEach((f, k) => { const H = new Float32Array(T * T), o = k * T * T * 4; for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { const q = f(x / T, y / T), i = y * T + x; H[i] = q[0]; d[o + i * 4] = cl(q[1] / 1.5) * 255; d[o + i * 4 + 3] = cl(q[2]) * 255; } for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { const i = y * T + x, a = H[y * T + (x + 1) % T] - H[y * T + (x + T - 1) % T], b = H[(y + 1) % T * T + x] - H[(y + T - 1) % T * T + x]; d[o + i * 4 + 1] = cl(.5 - a * F[k]) * 255; d[o + i * 4 + 2] = cl(.5 - b * F[k]) * 255; } });
  const c = document.createElement('canvas'); c.width = c.height = T; const g = c.getContext('2d', { willReadFrequently: true }); let s = 5; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  DESENHO.forEach((f, k) => { g.clearRect(0, 0, T, T); f(g, r); const p = g.getImageData(0, 0, T, T).data, o = (R.length + k) * T * T * 4; for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { const i = ((T - 1 - y) * T + x) * 4, j = o + (y * T + x) * 4, a = p[i + 3]; d[j] = a ? p[i] * .72 : 92; d[j + 1] = d[j + 2] = 128; d[j + 3] = a; } });
  const t = new THREE.DataArrayTexture(d, T, T, n); t.format = THREE.RGBAFormat; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = aniso; t.needsUpdate = true; return t;
}

export function criarRuido() { const n = 256, d = new Uint8Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) d[y * n + x] = h2(x, y, 907) * 255; const t = new THREE.DataTexture(d, n, n, THREE.RedFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t; }
