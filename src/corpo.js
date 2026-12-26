// O corpo de cada personagem é uma superfície só: tronco, pescoço, cabeça, braços, mãos, pernas e pés
// saem de um campo de distância com união suave, viram malha uma vez (redes de superfície) e seguem ossos com peso suave.
// Roupa, manchas e rosto são pintados no fragmento a partir da pose de repouso, então a borda fica nítida em qualquer distância.
import * as THREE from 'three';
const { min, max, abs, sqrt, sin, cos, floor, ceil } = Math, prende = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const sua = (a, b, x) => (x = prende((x - a) / (b - a))) * x * (3 - 2 * x);
// ---- medidas do boneco (espaço do corpo, sentado, de frente para -z)
export const OMBRO = [.335, .735], REPOUSO = 1.0, COTOVELO = -.25, MAO = -.49, BRACO = .9;
const CR = cos(REPOUSO), SR = sin(REPOUSO);
// ossos: 0 corpo, 1 tronco, 2 cabeça, 3 e 4 braço esquerdo, 5 e 6 braço direito, 7 cabelo solto
export const OSSO = { corpo: 0, tronco: 1, cabeca: 2, braco: [3, 5], fio: 7 };
// ---- campo de distância. Partes: 0 tronco, 1 cabeça, 2 braço, 3 perna, 4 pé
const D = new Float64Array(5); let L = null, HY = 1.3, HS = 1.42, NB = 0;
const suave = (a, b, k) => { const h = k - abs(a - b); return h > 0 ? min(a, b) - h * h * .25 / k : min(a, b); };
// cada forma vira 12 números: tipo, parte, k, e a geometria
const reta = l => { const F = new Float64Array(l.length * 12); l.forEach((p, i) => { const [t, parte, k, a, b, r1, r2, sz = 1] = p; const o = i * 12; F[o] = t; F[o + 1] = parte; F[o + 2] = k; F[o + 3] = a[0]; F[o + 4] = a[1]; F[o + 5] = a[2]; F[o + 6] = b[0]; F[o + 7] = b[1]; F[o + 8] = b[2]; F[o + 9] = r1 || 0; F[o + 10] = r2 ?? r1 ?? 0; F[o + 11] = sz; }); return F; };
// elipsoide: a = centro, b = raios. cone: a até b, raio r1 até r2, achatado em z por sz
export const eli = (parte, k, a, b) => [0, parte, k, a, b], cone = (parte, k, a, b, r1, r2, sz) => [1, parte, k, a, b, r1, r2, sz], caixa = (parte, k, a, b, r) => [2, parte, k, a, b, r];
// cada parte tem uma esfera em volta: longe dela, basta a distância até a esfera
const PT = Array.from({ length: 5 }, () => new Float64Array(6)); // começo, fim, centro, raio
function prepara(formas, hy, hs) {
  formas = [...formas].sort((a, b) => a[1] - b[1]); L = reta(formas); NB = formas.length; HY = hy; HS = hs;
  for (let q = 0; q < 5; q++) { const l = formas.filter(f => f[1] === q && f[2] > 0), T = PT[q], c = [0, 0, 0], pts = l.flatMap(f => { const r = f[0] === 1 ? Math.max(f[5], f[6]) : f[0] === 0 ? Math.max(...f[4]) : Math.hypot(...f[4]); return f[0] === 1 ? [[f[3], r], [f[4], r]] : [[f[3], r]]; }); T[0] = formas.findIndex(f => f[1] === q) * 12; T[1] = T[0] + formas.filter(f => f[1] === q).length * 12; if (!pts.length) { T[0] = T[1] = 0; T[5] = -9; continue; }
    for (const [p] of pts) for (let i = 0; i < 3; i++) c[i] += p[i] / pts.length; if (q < 2) c[0] = 0; T[2] = c[0]; T[3] = c[1]; T[4] = c[2]; T[5] = Math.max(...pts.map(([p, r]) => Math.hypot(Math.abs(p[0]) + (q < 2 ? 0 : -c[0]), p[1] - c[1], p[2] - c[2]) + r)); }
}
function campo(x, y, z) {
  x = abs(x); const F = L, bx = x - OMBRO[0], by = y - OMBRO[1];
  for (let q = 0; q < 5; q++) { const T = PT[q]; let X = x, Y = y, Z = z, e = 1; if (q === 1) { X = x / HS; Y = (y - HY) / HS; Z = z / HS; e = HS; } else if (q === 2) { X = bx * CR + by * SR; Y = -bx * SR + by * CR; }
    const u = X - T[2], v = Y - T[3], w = Z - T[4], l = (sqrt(u * u + v * v + w * w) - T[5]) * e; if (l > .22) { D[q] = l; continue; } let D0 = 9;
    for (let o = T[0], n = T[1]; o < n; o += 12) {
      let px = X - F[o + 3], py = Y - F[o + 4], pz = Z - F[o + 5], d; const t = F[o];
      if (t === 0) { const a = F[o + 6], b = F[o + 7], c = F[o + 8], ux = px / a, uy = py / b, uz = pz / c, k0 = sqrt(ux * ux + uy * uy + uz * uz), vx = ux / a, vy = uy / b, vz = uz / c, k1 = sqrt(vx * vx + vy * vy + vz * vz); d = k1 > 1e-6 ? k0 * (k0 - 1) / k1 : -min(a, b, c); }
      else if (t === 2) { const r = F[o + 9], ux = abs(px) - F[o + 6] + r, uy = abs(py) - F[o + 7] + r, uz = abs(pz) - F[o + 8] + r, vx = max(ux, 0), vy = max(uy, 0), vz = max(uz, 0); d = sqrt(vx * vx + vy * vy + vz * vz) + min(max(ux, uy, uz), 0) - r; }
      else { const sz = F[o + 11], bx = F[o + 6] - F[o + 3], by = F[o + 7] - F[o + 4], bz = (F[o + 8] - F[o + 5]) / sz; pz /= sz; let h = (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz); h = h < 0 ? 0 : h > 1 ? 1 : h; px -= bx * h; py -= by * h; pz -= bz * h; d = (sqrt(px * px + py * py + pz * pz) - F[o + 9] - (F[o + 10] - F[o + 9]) * h) * (sz < 1 ? .5 + sz * .5 : 1); }
      const k = F[o + 2] / e; if (k < 0) { const h = -k - abs(D0 + d); D0 = h > 0 ? max(D0, -d) + h * h * .25 / -k : max(D0, -d); } else { const h = k - abs(D0 - d); D0 = h > 0 ? min(D0, d) - h * h * .25 / k : min(D0, d); } // k negativo escava
    } D[q] = D0 * e; }
  let d = suave(D[0], D[3], .14); d = suave(d, D[4], .03); d = suave(d, D[1], .11); return suave(d, D[2], .10);
}
// ---- redes de superfície: um vértice por célula, puxado para cima da superfície exata
// memória de trabalho reaproveitada: montar um boneco quase não gera lixo
let V = new Float32Array(1), mapa = new Int32Array(1); const Pb = new Float32Array(30000), Ib = new Uint16Array(60000), par = new Int32Array(10000);
let sx = 0, sy0 = 0, sz0 = 0, sc = 0;
const X = (a, b, y, z) => { if (a < 0 !== b < 0) { sx += a / (a - b); sy0 += y; sz0 += z; sc++; } }, Y = (a, b, x, z) => { if (a < 0 !== b < 0) { sy0 += a / (a - b); sx += x; sz0 += z; sc++; } }, Z = (a, b, x, y) => { if (a < 0 !== b < 0) { sz0 += a / (a - b); sx += x; sy0 += y; sc++; } };
function malha(campo, cel, cx, y0, y1, z0, z1, meia, foca) {
  const x1 = ceil(cx / cel) + 1, nx = x1 * 2 + 1, ny = ceil((y1 - y0) / cel) + 2, nz = ceil((z1 - z0) / cel) + 2, tam = nx * ny * nz, B = 3; if (V.length < tam) { V = new Float32Array(tam); mapa = new Int32Array(tam); } V.fill(1, 0, tam); mapa.fill(-1, 0, tam);
  // só mede de verdade os blocos que podem ter superfície, e depois só varre as linhas que passam neles; metade espelha a outra
  const li = new Int16Array(ny * nz).fill(9999), lf = new Int16Array(ny * nz).fill(-1);
  for (let K = 0; K < nz; K += B) for (let J = 0; J < ny; J += B) for (let I = meia ? 0 : -x1; I <= x1; I += B) {
    if (foca) foca(0); const d = campo((I + 1) * cel, y0 + (J + 1) * cel, z0 + (K + 1) * cel), longe = d > cel * 3.4 || d < cel * -3.4; if (longe && d > 0) continue; if (foca && !longe) foca(cel * 4.4); const ke = min(K + B, nz), je = min(J + B, ny), ie = min(I + B, x1 + 1);
    for (let k = K; k < ke; k++) for (let j = J; j < je; j++) { const r = nx * (j + ny * k) + x1, w = j + ny * k, y = y0 + j * cel, z = z0 + k * cel; if (!longe) { if (I + x1 < li[w]) li[w] = I + x1; if (ie + x1 > lf[w]) lf[w] = ie + x1; } for (let i = I; i < ie; i++) { const v = longe ? d : campo(i * cel, y, z); V[r + i] = v; if (meia) V[r - i] = v; } } }
  if (foca) foca(0); const sy = nx, sz = nx * ny, lim = cel * 2.2; let n = 0, ni = 0;
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) { const w = j + ny * k; if (lf[w] < 0) continue; const i0 = meia ? max(0, 2 * x1 - lf[w] - 1) : max(0, li[w] - 1), i1 = min(nx - 1, lf[w] + 1); for (let i = i0, a = nx * w + i0; i < i1; i++, a++) {
    const v0 = V[a]; if (v0 > lim || v0 < -lim) continue; const v1 = V[a + 1], v2 = V[a + sy], v3 = V[a + sy + 1], v4 = V[a + sz], v5 = V[a + sz + 1], v6 = V[a + sz + sy], v7 = V[a + sz + sy + 1], s = (v0 < 0) + (v1 < 0) + (v2 < 0) + (v3 < 0) + (v4 < 0) + (v5 < 0) + (v6 < 0) + (v7 < 0); if (s === 0 || s === 8) continue;
    sx = sy0 = sz0 = sc = 0;
    X(v0, v1, 0, 0); X(v2, v3, 1, 0); X(v4, v5, 0, 1); X(v6, v7, 1, 1); Y(v0, v2, 0, 0); Y(v1, v3, 1, 0); Y(v4, v6, 0, 1); Y(v5, v7, 1, 1); Z(v0, v4, 0, 0); Z(v1, v5, 1, 0); Z(v2, v6, 0, 1); Z(v3, v7, 1, 1);
    if (meia) { par[n] = -1; if (i >= x1) { const e = mapa[a + 2 * (x1 - i) - 1]; par[n] = e; par[e] = -2; } } mapa[a] = n; Pb[n * 3] = (i - x1 + sx / sc) * cel; Pb[n * 3 + 1] = y0 + (j + sy0 / sc) * cel; Pb[n++ * 3 + 2] = z0 + (k + sz0 / sc) * cel;
    if (j && k && v0 < 0 !== v1 < 0) quad(a, a - sy, a - sy - sz, a - sz, v0 < 0); if (i && k && v0 < 0 !== v2 < 0) quad(a, a - sz, a - sz - 1, a - 1, v0 < 0); if (i && j && v0 < 0 !== v4 < 0) quad(a, a - 1, a - 1 - sy, a - sy, v0 < 0);
  } }
  function quad(a, b, c, d, f) { a = mapa[a]; b = mapa[b]; c = mapa[c]; d = mapa[d]; Ib[ni] = a; Ib[ni + 1] = f ? b : c; Ib[ni + 2] = f ? c : b; Ib[ni + 3] = a; Ib[ni + 4] = f ? c : d; Ib[ni + 5] = f ? d : c; ni += 6; }
  return { P: Pb.slice(0, n * 3), I: Ib.subarray(0, ni), n, par };
}
// ---- formas do corpo comum
const TRONCO = [eli(0, .1, [0, .29, .01], [.41, .35, .345]), cone(0, .12, [0, .30, .0], [0, .70, 0], .355, .215, .84), cone(0, .12, [0, .72, 0], [.235, .70, 0], .15, .12, .95)];
const ROSTO = [eli(1, .08, [0, .02, .0], [.298, .298, .292]), eli(1, .12, [.135, -.115, -.115], [.155, .135, .15]), eli(1, .1, [0, -.2, -.13], [.13, .08, .12])];
export const FORMAS = {
  tronco: TRONCO, rosto: ROSTO, pescoco: [cone(1, .10, [0, -.26, .02], [0, -.36, .02], .108, .112)], orelha: [eli(1, .035, [.298, -.035, -.005], [.045, .072, .058]), eli(1, -.02, [.345, -.035, -.03], [.02, .036, .03])], nariz: r => [eli(1, .022, [0, -.05, -.295], [r * 1.15, r * .9, r * .95])],
  // manga: até onde vai (y do braço), 0 = sem manga
  braco: (manga, abre = .03) => [cone(2, .05, [0, 0, 0], [0, COTOVELO, 0], .125, .106), cone(2, .05, [0, COTOVELO, 0], [0, MAO + .06, 0], .102, .078), ...(manga ? [cone(2, .03, [0, -.02, 0], [0, manga + .035, 0], .122, .106 + abre)] : [])],
  mao: [eli(2, .05, [0, MAO, 0], [.088, .1, .072]), eli(2, .04, [-.005, MAO - .07, .005], [.078, .078, .06]), cone(2, .035, [-.02, MAO + .02, -.05], [-.035, MAO - .055, -.115], .042, .036)],
  perna: [cone(3, .05, [.16, .19, -.05], [.2, .315, -.66], .165, .125)], pe: [eli(4, .04, [.21, .385, -.80], [.125, .185, .125]), eli(4, .06, [.205, .29, -.75], [.115, .10, .12])],
};
const guardado = new Map();
// c: { formas, hy, hs, cel, manga, mancha(x,y,z,h,b,D), barriga(...), nu } -> geometria pronta, guardada por id
export function esculpe(id, c) {
  if (guardado.has(id)) return guardado.get(id); prepara(c.formas, c.hy, c.hs); const { P, I, n, par } = malha(campo, c.cel || .055, .92, -.12, c.hy + (c.alto || .34) * c.hs + .06, -1.12, .62, true), N = new Float32Array(n * 3), F = new Float32Array(n * 4), G = new Float32Array(n * 4), SI = new Uint8Array(n * 4), SW = new Float32Array(n * 4), BB = new Float32Array(n * 2), d0 = .012, manga = c.manga || 0, h = [0, 0, 0], b = [0, 0, 0], tira = new Uint8Array(n);
  // só o lado direito é medido; o esquerdo é o espelho dele
  for (let i = 0; i < n; i++) { const e = par[i]; if (e === -2) continue; let x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; const a = campo(x + d0, y - d0, z - d0), a1 = campo(x - d0, y - d0, z + d0), a2 = campo(x - d0, y + d0, z - d0), a3 = campo(x + d0, y + d0, z + d0), gT = D[0], gH = D[1], gA = D[2], gL = D[3], gF = D[4];
    let nx = a - a1 - a2 + a3, ny = -a - a1 + a2 + a3, nz = -a + a1 - a2 + a3; const l = 1 / (sqrt(nx * nx + ny * ny + nz * nz) || 1), m = prende((a + a1 + a2 + a3) * .25, -.03, .03); nx *= l; ny *= l; nz *= l; x -= nx * m; y -= ny * m; z -= nz * m; const oc = prende(campo(x + nx * .12, y + ny * .12, z + nz * .12) / .12); D[0] = gT; D[1] = gH; D[2] = gA; D[3] = gL; D[4] = gF; vert(i, x, y, z, nx, ny, nz, oc); if (e >= 0) vert(e, -x, y, z, -nx, ny, nz, oc); }
  function vert(i, x, y, z, nx, ny, nz, oc) {
    P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; N[i * 3] = nx; N[i * 3 + 1] = ny; N[i * 3 + 2] = nz;
    const dT = D[0], dH = D[1], dA = D[2], dL = D[3], dF = D[4], s = x < 0 ? 0 : 1, ax = abs(x) - OMBRO[0], ay = y - OMBRO[1]; b[0] = ax * CR + ay * SR; b[1] = -ax * SR + ay * CR; b[2] = z; h[0] = x / c.hs; h[1] = (y - c.hy) / c.hs; h[2] = z / c.hs;
    BB[i * 2] = b[1]; BB[i * 2 + 1] = min(dT, dH, dL) - dA;
    // campos de roupa: positivos onde a peça cobre
    F[i * 4] = min(dH - dT, min(dL, dF) - dT, manga ? max(dA - dT, b[1] - manga) : dA - dT + .01); F[i * 4 + 1] = manga && !c.igual ? min(b[1] - manga, dH - dA + .02, dT - dA + .04, min(dL, dF) - dA) : -1; F[i * 4 + 2] = min(dT, dH, dA) - dL; F[i * 4 + 3] = min(dL, dT, dH, dA) - dF;
    if (c.nuo) F[i * 4] = F[i * 4 + 1] = F[i * 4 + 2] = F[i * 4 + 3] = -1;
    G[i * 4] = c.mancha ? c.mancha(x, y, z, h, b, D) : -1; G[i * 4 + 1] = c.barriga ? c.barriga(x, y, z, h, b, D) : -1; G[i * 4 + 2] = .42 + .58 * sqrt(oc); G[i * 4 + 3] = dH < min(dT, dA) ? 1 : 0; tira[i] = (y < .12 && ny < -.45) || (c.coberto && dH < dT - .1 && dH < dA - .1 && c.coberto(h[0], h[1], h[2])) ? 1 : 0;
    const wA = sua(-.13, .09, min(dT, dH, dL, dF) - dA), wC = sua(-.12, .10, min(dT, dA, dL, dF) - dH), cot = sua(COTOVELO + .09, COTOVELO - .10, b[1]), wR = max(sua(.02, .22, dT - min(dL, dF)), (1 - sua(-.06, .22, y)) * (1 - wA)), wT = max(0, 1 - max(wA, wC, wR)), r = 3 + s * 2; const p = i * 4, w0 = wR * (1 - wA), so = 1 / (wT + 1e-4 + wC + wA + w0); SI[p] = 1; SI[p + 1] = 2; SW[p + 1] = wC * so; if (wA > 0) { SI[p + 2] = r; SI[p + 3] = r + 1; SW[p] = (wT + 1e-4 + w0) * so; SW[p + 2] = wA * (1 - cot) * so; SW[p + 3] = wA * cot * so; } else { SI[p + 2] = 0; SW[p] = (wT + 1e-4) * so; SW[p + 2] = w0 * so; }
  }
  const g = new THREE.BufferGeometry(), at = (n, a, s) => g.setAttribute(n, new THREE.BufferAttribute(a, s)); at('position', P, 3); at('normal', N, 3); at('aF', F, 4); at('aG', G, 4); at('aB', BB, 2); at('skinIndex', SI, 4); at('skinWeight', SW, 4); let J = 0; for (let i = 0; i < I.length; i += 3) if (!(tira[I[i]] & tira[I[i + 1]] & tira[I[i + 2]])) { I[J] = I[i]; I[J + 1] = I[i + 1]; I[J + 2] = I[i + 2]; J += 3; } g.setIndex(new THREE.BufferAttribute(I.slice(0, J), 1)); g.userData.guarda = 1; guardado.set(id, g); return g;
}
// cabelo de cachos: bolas com união suave numa superfície só. b: [x, y, z, raio, tom]; base: [x, y, z, raio]
const TC = [0, 0, 0], TW = [0, 0, 0], TD = [0, 0, 0];
export function bolas(l, base, cor, cel = .044, k = .045, desce = 0) {
  const n = l.length, F = new Float64Array(n * 4), perto = new Int32Array(n), dd = new Float64Array(n); l.forEach((e, i) => { for (let j = 0; j < 4; j++) F[i * 4 + j] = e[j]; perto[i] = i; }); let q = n, a1 = 0, a2 = 0, qual = -1, gx = 0, gy = 0, gz = 0;
  // f mede e guarda o gradiente da união suave em gx, gy, gz. foca: dentro de um bloco só contam as bolas que chegam nele
  const f = (x, y, z) => { let X = x - base[0], Y = y - base[1], Z = z - base[2], e = sqrt(X * X + Y * Y + Z * Z) || 1, d = e - base[3], u = X / e, v = Y / e, w = Z / e; a1 = a2 = 9; qual = -1; for (let c = 0; c < q; c++) { const o = perto[c], i = o * 4; X = x - F[i]; Y = y - F[i + 1]; Z = z - F[i + 2]; const r = sqrt(X * X + Y * Y + Z * Z) || 1; e = r - F[i + 3]; dd[o] = e; if (e < a1) { a2 = a1; a1 = e; qual = o; } else if (e < a2) a2 = e; const h = k - abs(d - e); let t = e < d ? 1 : 0; if (h > 0) t = e < d ? 1 - h * .5 / k : h * .5 / k; if (t > 0) { u += (X / r - u) * t; v += (Y / r - v) * t; w += (Z / r - w) * t; } d = h > 0 ? min(d, e) - h * h * .25 / k : min(d, e); } gx = u; gy = v; gz = w; return d; };
  const foca = r => { if (!r) { q = n; for (let i = 0; i < n; i++) perto[i] = i; return; } let c = 0; const lim = a1 + r + k; for (let i = 0; i < n; i++) if (dd[i] < lim) perto[c++] = i; q = c; };
  const m = malha(f, cel, .56, -.62, .62, -.52, .60, false, foca), { P, I } = m, N = new Float32Array(m.n * 3), K = new Float32Array(m.n * 3), A = new Float32Array(m.n * 3);
  for (let i = 0; i < m.n; i++) { let x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], nx, ny, nz; for (let v = 0; v < 2; v++) { const d = f(x, y, z), h = 1 / (sqrt(gx * gx + gy * gy + gz * gz) || 1); nx = gx * h; ny = gy * h; nz = gz * h; if (!v) { const m = prende(d, -.02, .02); x -= nx * m; y -= ny * m; z -= nz * m; } }
    P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; N[i * 3] = nx; N[i * 3 + 1] = ny; N[i * 3 + 2] = nz; const ao = .25 + .75 * sua(0, .045, abs(a2 - a1)) * (a1 < .02 ? 1 : .7); const q = l[max(0, qual)], s = (q[4] || 1) * (.50 + .50 * ao); K[i * 3] = cor[0] * s; K[i * 3 + 1] = cor[1] * s; K[i * 3 + 2] = cor[2] * s;
    let r = Math.hypot(q[0], q[1], q[2]) || 1; const o0 = q[0] / r, o1 = q[1] / r, o2 = q[2] / r, lat = abs(o1) > .9; let ex = lat ? 1 : o2, ez = lat ? 0 : -o0; r = Math.hypot(ex, ez) || 1; ex /= r; ez /= r; const wx = o1 * ez, wy = o2 * ex - o0 * ez, wz = -o1 * ex, dx = (x - q[0]) / q[3], dy = (y - q[1]) / q[3], dz = (z - q[2]) / q[3]; A[i * 3] = (dx * ex + dz * ez) * (qual % 2 ? 1 : -1); A[i * 3 + 1] = dx * wx + dy * wy + dz * wz; A[i * 3 + 2] = sua(.006, .05, a2 - a1) * sua(.03, .0, a1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(K, 3)); g.setAttribute('aK', new THREE.BufferAttribute(A, 3)); g.setIndex(new THREE.BufferAttribute(I.slice(), 1)); return g;
}
// ---- os acessórios foram desenhados para o corpo antigo: aqui eles vestem o novo
const LARG = [[.0, 1.07], [.36, 1.06], [.48, 1.0], [.6, .955], [.7, .90], [.78, .85], [.86, .84], [.95, .86], [1.1, 1]];
export const cinta = y => { for (let i = 1; i < LARG.length; i++) if (y < LARG[i][0]) { const [a, p] = LARG[i - 1], [b, q] = LARG[i]; return p + (q - p) * max(0, (y - a) / (b - a)); } return 1; };
export const ajuste = { reto: 0 };
export function veste(p, osso) { if (osso === 1) { if (ajuste.reto) { p.x *= .84; return p; } const r = Math.hypot(p.x, p.z), k = 1 + (cinta(p.y) - 1) * (1 - sua(.55, .9, r)); p.x *= k; p.z *= k; } else if (osso > 2) { const r = Math.hypot(p.x, p.z), k = 1 + .10 * (1 - sua(.17, .24, r)); p.y *= BRACO; p.x *= k; p.z *= k; } return p; }
const eixo = new THREE.Vector3(), normalM = new THREE.Matrix3();
// uma lista de peças do mesmo acabamento vira uma malha só, com pele
export function junta(lista, bind, cabelo) {
  let nv = 0, ni = 0; for (const p of lista) { nv += p.g.attributes.position.count; ni += p.g.index ? p.g.index.count : p.g.attributes.position.count; }
  const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), K = new Float32Array(nv * 3), SI = new Uint8Array(nv * 4), SW = new Float32Array(nv * 4), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let v = 0, w = 0; const AK = cabelo && new Float32Array(nv * 3);
  for (const { g, m, cor, tinta, osso, fio } of lista) { const p = g.attributes.position, q = g.attributes.normal, c = tinta && g.attributes.color, n = p.count, pa = p.array, qa = q.array, ca = c && c.array, B = bind[osso].elements; normalM.getNormalMatrix(m);
    for (let i = 0; i < n; i++, v++) { eixo.set(pa[i * 3], pa[i * 3 + 1], pa[i * 3 + 2]).applyMatrix4(m); veste(eixo, osso); const y = eixo.y, z = eixo.z; eixo.applyMatrix4(bind[osso]); P[v * 3] = eixo.x; P[v * 3 + 1] = eixo.y; P[v * 3 + 2] = eixo.z; eixo.set(qa[i * 3], qa[i * 3 + 1], qa[i * 3 + 2]).applyMatrix3(normalM).normalize(); const a = eixo.x, b = eixo.y, d = eixo.z; N[v * 3] = B[0] * a + B[4] * b + B[8] * d; N[v * 3 + 1] = B[1] * a + B[5] * b + B[9] * d; N[v * 3 + 2] = B[2] * a + B[6] * b + B[10] * d;
      K[v * 3] = cor.r * (ca ? ca[i * 3] : 1); K[v * 3 + 1] = cor.g * (ca ? ca[i * 3 + 1] : 1); K[v * 3 + 2] = cor.b * (ca ? ca[i * 3 + 2] : 1);
      let o2 = osso, k = 0; if (osso > 2) { o2 = osso + 1; k = sua(COTOVELO + .09, COTOVELO - .10, y); } else if (osso === 2 && fio) { o2 = 7; k = fio * sua(.22, -.42, y) * sua(-.25, .15, z); } SI[v * 4] = osso; SI[v * 4 + 1] = o2; SW[v * 4] = 1 - k; SW[v * 4 + 1] = k; }
    if (AK) { const k = g.attributes.aK, u = g.attributes.uv; for (let i = 0, j = (v - n) * 3; i < n; i++, j += 3) if (k) AK.set([k.getX(i), k.getY(i), k.getZ(i)], j); else { AK[j] = u ? u.getX(i) * 3 : 0; AK[j + 1] = u ? u.getY(i) : 0; AK[j + 2] = -1; } }
    const b = v - n, ix = g.index && g.index.array, t = ix ? ix.length : n, vira = m.determinant() < 0; for (let i = 0; i < t; i += 3, w += 3) { const x = ix ? ix[i] : i, y = ix ? ix[i + 1] : i + 1, z = ix ? ix[i + 2] : i + 2; I[w] = b + x; I[w + 1] = b + (vira ? z : y); I[w + 2] = b + (vira ? y : z); } }
  const g = new THREE.BufferGeometry(), at = (n, a, s) => g.setAttribute(n, new THREE.BufferAttribute(a, s)); at('position', P, 3); at('normal', N, 3); at('color', K, 3); if (AK) at('aK', AK, 3); at('skinIndex', SI, 4); at('skinWeight', SW, 4); g.setIndex(new THREE.BufferAttribute(I, 1)); return g;
}
// ---- material do corpo: um programa só para todos os personagens
const branco = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); branco.needsUpdate = true;
const GLSL = `uniform vec3 uCo,uC[7],uFc[7]; uniform vec4 uCb,uOl,uOt,uOm,uBo,uSb; uniform vec3 uVi; uniform sampler2D uTec; uniform vec3 uTr; uniform vec4 uLt,uLa; varying vec2 vB; varying vec3 vP; varying vec4 vF,vG; float fA; vec3 fC;
float bd(float f){ return smoothstep(-.7,.7,f/max(fwidth(f),1e-5)); }
float li(float d,float w){ float a=max(fwidth(d),1e-5); return smoothstep(w+a,w-a,d); }
void tinta(inout vec3 c,float f,vec3 n,float vinco){ float a=bd(f); c=mix(c,n,a); c*=1.-vinco*exp(-f*f*2600.)*(.5+.5*a); }
void cara(inout vec3 c,vec3 h){ fA=0.; fC=vec3(0.); if(vG.w<.5||h.z>.0) return; float pi=uOm.x, w;
  for(int i=0;i<2;i++){ float s=i==0?-1.:1.; vec2 bl=vec2((h.x-s*uBo.w)/.062,(h.y-uBo.x-.018)/.042); c=mix(c,uFc[3],exp(-dot(bl,bl)*1.1)*.62*step(h.z,-.02)); }
  if(uOt.z>-.5) for(int i=0;i<2;i++){ float s=i==0?-1.:1.; vec3 q=h-vec3(s*uOl.x,uOl.y,uOl.z), t=vec3(cos(uOl.w),0.,s*sin(uOl.w)), n=vec3(s*sin(uOl.w),0.,-cos(uOl.w)); if(dot(q,n)<-.10) continue; vec2 r=vec2(dot(q,t),q.y); vec2 e=(r-uVi.xy*.010)/uOt.xy; e.x+=s*e.y*.06; float lo=mix(1.35,-.42,pi)-.46*e.x*e.x*(1.-pi*1.55), R=length(e), a=li(R,1.), ab=bd(lo-e.y); vec3 k; vec2 g=uVi.xy*.16;
    if(uOt.z<.5){ k=mix(uFc[0],uFc[1],smoothstep(.15,-.95,e.y)*.85); k=mix(k,uFc[0],li(length((e-g*.6-vec2(0.,-.05))/vec2(.62,.62)),1.)*.75); }
    else { k=mix(uFc[2],uFc[2]*.72,smoothstep(.2,1.,e.y)); vec2 p=e-g-vec2(-s*.10,-.02); k=mix(k,uFc[1]*(1.-.35*smoothstep(-.4,.7,p.y)),li(length(p),uOt.w)); k=mix(k,uFc[0],li(length(p/(uOt.z>1.5?vec2(.24,.62):vec2(.56,.6))),uOt.z>1.5?1.:uOt.w*1.25)); }
    k=mix(k,vec3(1.),li(length((e-vec2(-.30,.40))/vec2(1.,.82)),.29)); k=mix(k,vec3(1.),li(length(e-vec2(.30,-.36)),.13)*.85); k*=1.-.25*smoothstep(.75,1.,R)*step(.5,uOt.z);
    a*=ab; fC=mix(fC,k,a); fA=max(fA,a); float ci=li(abs(e.y-min(lo,sqrt(max(0.,1.-min(e.x*e.x,1.))))),mix(.10+.06*uOm.w,.13,pi))*li(abs(e.x),1.02); fC=mix(fC,uFc[0],ci); fA=max(fA,ci);
    if(uOm.w>.5) for(int j=0;j<2;j++){ float f=float(j); vec2 o=vec2(s*e.x-.86-f*.02,e.y-mix(.42+f*.34,-.38-f*.2,pi)), d=normalize(vec2(1.,mix(.55+f*.35,-.2,pi))); float m=clamp(dot(o,d),0.,.52); float l=li(length(o-d*m),.085*(1.-m*1.2)); fC=mix(fC,uFc[0],l); fA=max(fA,l); }
    if(uSb.x>0.){ vec2 o=vec2(r.x*s,r.y-uSb.y-uOm.z*.018); float y=o.y+o.x*o.x*4.5-uSb.z*o.x; float l=li(abs(y),uSb.x*(1.-.55*smoothstep(.0,.075,abs(o.x+.01))))*li(abs(o.x),.066); c=mix(c,uFc[4],l*.92); } }
  if(uBo.y>0.&&h.z<-.08){ vec2 m=vec2(h.x,h.y-uBo.x); float W=uBo.y, cu=m.x*m.x*uBo.z/(W*W), op=uOm.y, y=m.y-cu+uBo.z*.6, ln=li(length(vec2(max(abs(m.x)-W,0.),y)),.0105); float fu=op*(.105)*(1.-m.x*m.x/(W*W)), de=bd(min(-y+.004,y+fu))*step(abs(m.x),W)*step(.02,op); vec3 k=mix(uFc[5],uFc[6],bd(-(y+fu*.52)-m.x*m.x*4.)); k=mix(k,vec3(1.,.98,.95),bd(y+.017)*step(.3,op)); fC=mix(fC,uFc[5],ln); fA=max(fA,ln); fC=mix(fC,k,de*(1.-ln*.6)); fA=max(fA,de); } }`;
export const CONTORNO = { value: new THREE.Color('#ffb45a') };
export function matCorpo(mc, cores, tec, o = {}) {
  const m = new THREE.MeshMatcapMaterial({ matcap: mc }), C = c => new THREE.Color(c), r = o.rosto || {}, U = {
    uCo: CONTORNO, uC: { value: cores.map(C) }, uTec: { value: tec ? (tec.userData.tec = 1, tec) : branco }, uTr: { value: tec ? new THREE.Vector3(tec.repeat.x, tec.repeat.y, 1) : new THREE.Vector3(1, 1, 0) }, uCb: { value: new THREE.Vector4(0, o.hy, 0, o.hs) },
    uLt: { value: new THREE.Vector4(...(o.listra?.[0] || [0, 0, 0, 0])) }, uLa: { value: new THREE.Vector4(...(o.listra?.[1] || [0, 0, 0, 0])) },
    uOl: { value: new THREE.Vector4(...(r.olho || [.118, .005, -.285, .42])) }, uOt: { value: new THREE.Vector4(...(r.tam || [.049, .066]), r.tipo ?? 0, r.iris ?? .62) }, uOm: { value: new THREE.Vector4(0, 0, 0, r.cilio ? 1 : 0) }, uVi: { value: new THREE.Vector3() },
    uBo: { value: new THREE.Vector4(r.boca ?? -.112, r.larg ?? .062, r.riso ?? .030, r.bx ?? .2) }, uSb: { value: new THREE.Vector4(r.sobr ? r.sg ?? .0125 : 0, r.sy ?? .108, r.bravo ?? -.12, 0) }, uFc: { value: [r.preto || '#1d1220', r.cor || '#7a4a34', r.branco || '#ffffff', r.cora || cores[0], r.sobr || '#000000', r.dentro || '#6a1f24', '#f0808a'].map(C) } };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('void main() {', 'attribute vec4 aF,aG; attribute vec2 aB; varying vec2 vB; varying vec3 vP; varying vec4 vF,vG; void main() { vP=position; vB=aB; vF=aF; vG=aG;');
    s.fragmentShader = s.fragmentShader.replace('void main() {', GLSL + 'void main() {').replace('#include <color_fragment>', `vec3 co=uC[0]; float vi=.30; tinta(co,vF.z,uC[3],vi); { vec3 t=uC[1]; if(uTr.z>.5){ float k=.1591549/max(dot(vP.xz,vP.xz),1e-4); vec3 a=dFdx(vP),b=dFdy(vP); t=textureGrad(uTec,vec2(atan(vP.x,vP.z)*.1591549+.5,vP.y/.95)*uTr.xy,vec2((vP.z*a.x-vP.x*a.z)*k,a.y/.95)*uTr.xy,vec2((vP.z*b.x-vP.x*b.z)*k,b.y/.95)*uTr.xy).rgb; } tinta(co,vF.x,t,vi); } tinta(co,vF.y,uC[2],vi); { bool br=vB.y>0.; vec4 l=br?uLa:uLt; float q=(br?-vB.x:vP.y)*l.x+l.y, f=(sin(q)-l.z)/max(fwidth(q),1e-5); if(l.x>0.&&max(vF.x,vF.y)>l.w) co=mix(co,uC[5],smoothstep(-.7,.7,f)); } tinta(co,vF.w,uC[4],vi); co=mix(co,uC[5],smoothstep(-.013,.013,vG.x)); co=mix(co,uC[6],smoothstep(-.009,.009,vG.y));
      cara(co,(vP-uCb.xyz)/uCb.w); float ao=vG.z; co*=mix(vec3(.60,.42,.44),vec3(1.),ao); diffuseColor.rgb=co;`).replace('#include <opaque_fragment>', 'float cr=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.); outgoingLight+=uCo*cr*cr*cr*.62*(.35+.65*clamp(normal.y*.6+.6,0.,1.))*ao; outgoingLight=mix(outgoingLight,fC*(.80+.20*matcapColor.rgb),fA);\n#include <opaque_fragment>'); };
  m.customProgramCacheKey = () => 'corpo'; m.userData.U = U; return m;
}
