// bonecos e bacias de barro pintado: malha pronta em docs/barro/<id>.bin, pintura em .webp e relevo em _n.webp
import * as THREE from 'three';
// ombro, pescoco e quadril: onde cada parte gira. perna: quanto o quadril levanta a perna para o pé apoiar na borda
const B = (pescoco, ombro, quadril, z = .06, mais) => ({ esc: 1.03, z, y: .12, pescoco, ombro, quadril, perna: .24, ...mais });
export const BONECOS = {
  crianca: B([0, 1.06, .30], [.21, .93, .26], [0, .24, .30]),
  vo: B([0, 1.03, .40], [.24, .88, .42], [0, .24, .45], -.02),
  robo: B([0, .96, .52], [.31, .80, .50], [0, .26, .52], -.06),
  sanfoneiro: B([0, 1.02, .46], [.30, .85, .45], [0, .22, .42], -.02),
  esqueleto: B([0, 1.0, .46], [.24, .86, .46], [0, .24, .46], -.04),
  mergulhador: B([0, .98, .32], [.22, .84, .34], [0, .24, .36]),
  vaqueiro: B([0, 1.04, 0.4], [0.3, 0.9, 0.3], [0, .24, 0.35], 0.06),
  pescador: B([0, 1.2, 0.4], [0.5, 1.0, 0.2], [0, .24, 0.1], 0.06),
  astronauta: B([0, 1.04, 0.25], [0.35, 0.95, 0.1], [0, .24, 0.1], 0.06),
  gato: B([0, 1.02, .25], [.22, .84, .28], [0, .24, .32], .06),
  anjinho: B([0, 0.9, 0.3], [0.25, 0.75, 0.3], [0, .24, 0.2], 0.06),
  diabinho: B([0, 0.88, 0.2], [0.3, 0.75, 0.2], [0, .24, 0.25], 0.06),
  dragao: B([0, 1.0, 0.1], [0.3, 0.6, 0.1], [0, .24, 0.05], 0.06),
  rezadeira: B([0, 1.0, 0.05], [0.3, 0.7, 0.1], [0, .24, 0.0], 0.06),
  relojoeiro: B([0, 1.03, 0.38], [0.3, 0.95, 0.38], [0, .24, 0.35], 0.06),
  atena: B([0, 0.98, 0.42], [0.3, 0.85, 0.42], [0, .24, 0.4], 0.06),
  zeusinho: B([0, 1.0, 0.2], [0.45, 0.95, 0.2], [0, .24, 0.05], 0.06),
  lourdinha: B([0, 0.85, 0.3], [0.25, 0.75, 0.25], [0, .24, 0.25], 0.06),
  icaro: B([0, 0.92, 0.35], [0.25, 0.8, 0.35], [0, .24, 0.35], 0.06),
  medusa: B([0, 0.98, 0.4], [0.25, 0.85, 0.4], [0, .24, 0.35], 0.06),
  minotauro: B([0, 1.1, 0.05], [0.5, 0.9, 0.1], [0, .24, 0.05], 0.06),
  netuno: B([0, 1.18, 0.25], [0.5, 1.0, 0.3], [0, .24, 0.15], 0.06),
  sucateira: B([0, 1.1, 0.55], [0.25, 1.0, 0.5], [0, .24, 0.45], 0.06),
  equilibrista: B([0, 1.12, 0.45], [0.26, 0.9, 0.48], [0, .24, 0.45], 0.06),
  surfista: B([0, 1.02, 0.35], [0.35, 0.85, 0.35], [0, .24, 0.2], 0.06),
  bailarina: B([0, 1.02, 0.2], [0.35, 0.9, 0.1], [0, .24, 0.05], 0.06),
  et: B([0, 0.57, -0.08], [0.2, 0.45, -0.08], [0, .24, -0.1], 0.06),
  dino: B([0, 0.78, 0.05], [0.45, 0.75, 0.05], [0, .24, 0.05], 0.06),
  zabumbeira: B([0, 0.98, 0.28], [0.4, 0.8, 0.2], [0, .24, 0.0], 0.06),
  trianguleiro: B([0, 0.93, 0.15], [0.4, 0.75, 0.1], [0, .24, 0.05], 0.06),
};
// senta: altura do corpo em cima do fundo desta bacia
export const BACIAS = {
  bacia: { raio: 1.12, alto: 0.86, y: 0.02, senta: 0.14 },
  harpa: { raio: 1.3, alto: 0.8, y: 0, senta: 0.35 },
  tacho: { raio: 1.22, alto: 0.8, y: 0, senta: 0.39 },
  disco: { raio: 1.5, alto: 0.95, y: 0, senta: 0.42 },
  foguete: { raio: 1.8, alto: 0.95, y: 0, senta: 0.49 },
  dourada: { raio: 1.18, alto: 0.76, y: 0, senta: 0.61 },
  jangada: { raio: 1.55, alto: 0.72, y: 0, senta: 0.39 },
  boia: { raio: 1.2, alto: 1.1, y: 0, senta: 0.1 },
  melancia: { raio: 1.12, alto: 0.78, y: 0, senta: 0.3 },
};
const ARTE = 1; // sobe quando as malhas de barro mudarem
const guardado = new Map(), carregador = new THREE.TextureLoader();
export const temBarro = id => !!(BONECOS[id] || BACIAS[id]);
export const barro = id => guardado.get(id)?.pronto || null;
const tex = (u, cor) => carregador.loadAsync(u).then(t => { t.flipY = false; t.anisotropy = 4; if (cor) t.colorSpace = THREE.SRGBColorSpace; return t; });
export function trazBarro(id) {
  if (!temBarro(id)) return Promise.resolve(null); let g = guardado.get(id); if (g) return g.p;
  const u = `barro/${id}`, v = `?${ARTE}`; g = { pronto: null }; guardado.set(id, g);
  return g.p = Promise.all([fetch(`${u}.bin${v}`).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }), tex(`${u}.webp${v}`, 1), tex(`${u}_n.webp${v}`)]).then(([b, map, normalMap]) => {
    const [nv, nf, no] = new Uint32Array(b, 0, 3), c = new Float32Array(b, 12, 6), q = new Uint16Array(b, 36, nv * 3), P = new Float32Array(nv * 3), ge = new THREE.BufferGeometry(); let o = 36 + nv * 6;
    for (let i = 0; i < nv * 3; i++) P[i] = (c[i % 3] + q[i] / 65535 * (c[3 + i % 3] - c[i % 3])) * (i % 3 === 1 ? 1 : -1); // no jogo a frente é -z
    ge.setAttribute('position', new THREE.BufferAttribute(P, 3)); ge.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(b, o, nv * 2), 2, true)); o += nv * 4; ge.setIndex(new THREE.BufferAttribute(new Uint16Array(b, o, nf * 3), 1)); o += nf * 6;
    const n8 = new Int8Array(b, o, nv * 3), N = new Float32Array(nv * 3); for (let i = 0; i < nv * 3; i++) N[i] = n8[i] / 127 * (i % 3 === 1 ? 1 : -1); ge.setAttribute('normal', new THREE.BufferAttribute(N, 3)); o += nv * 3;
    if (no) { ge.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(b, o, nv * 4), 4, true)); const I = new Uint8Array(nv * 4); for (let i = 0; i < nv; i++) I.set([0, 1, P[i * 3] < 0 ? 2 : 3, 4], i * 4); ge.setAttribute('skinIndex', new THREE.BufferAttribute(I, 4)); }
    ge.userData.guarda = 1; return g.pronto = { ge, map, normalMap };
  }).catch(e => { guardado.delete(id); console.warn('barro', id, e); return null; });
}
const G = (x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); return g; };
// o mesmo contrato do boneco antigo: as molas mexem em tronco, cabeca e bracos; aqui isso vira diferença em cima da pose modelada
export function montaBarro(id, d, mat) {
  const { ge } = barro(id), b = BONECOS[id], miolo = new THREE.Group(), base = G(0, b.y, b.z), tr = G(...b.quadril), q = b.quadril, sub = p => [p[0] - q[0], p[1] - q[1], p[2] - q[2]], ca = G(...sub(b.pescoco)), be = G(...sub([-b.ombro[0], b.ombro[1], b.ombro[2]])), bd = G(...sub(b.ombro)), pe = G(...q);
  miolo.add(base); base.add(tr, pe); tr.add(ca, be, bd); const inv = p => new THREE.Matrix4().makeTranslation(-p[0], -p[1], -p[2]), esq = new THREE.Skeleton([tr, ca, be, bd, pe], [inv(q), inv(b.pescoco), inv([-b.ombro[0], b.ombro[1], b.ombro[2]]), inv(b.ombro), inv(q)]);
  const o = new THREE.SkinnedMesh(ge, mat); o.frustumCulled = false; o.bind(esq, new THREE.Matrix4()); base.add(o); const v = () => new THREE.Group(), P = { d, miolo, tronco: v(), cabeca: v(), bracos: [v(), v()], antes: [v(), v()], fio: v(), esc: b.esc, esq, barro: 1 };
  P.assenta = (t, vel, noAr) => { tr.rotation.copy(P.tronco.rotation); ca.rotation.copy(P.cabeca.rotation); [be, bd].forEach((o, j) => { const s = j ? 1 : -1, a = s * P.bracos[j].rotation.z - .86; o.rotation.set(P.bracos[j].rotation.x + a * .75, s * a * .25, s * a * .75); }); pe.rotation.x = b.perna + (noAr ? .16 + Math.sin(t * 13) * .1 : Math.sin(t * 9) * .025 * vel) + P.tronco.rotation.x * .3; pe.rotation.y = P.tronco.rotation.y * .5; };
  return P;
}
export function bacia(id, g, mat) { const { ge } = barro(id), b = BACIAS[id], c = ge.clone(); c.userData = { semN: 1 }; c.computeBoundingBox(); const x = c.boundingBox, k = b.raio / ((x.max.z - x.min.z) / 2); c.translate(-(x.max.x + x.min.x) / 2, -x.min.y, -(x.max.z + x.min.z) / 2); c.scale(k, k * b.alto, k); c.translate(0, b.y, 0); g.add(new THREE.Mesh(c, mat)); }
