// bonecos e bacias de barro pintado: malha pronta em docs/barro/<id>.bin, pintura em .webp e relevo em _n.webp
import * as THREE from 'three';
// ombro, pescoco e quadril: onde cada parte gira. perna: quanto o quadril levanta a perna para o pé apoiar na borda
const B = (pescoco, ombro, quadril, z = .06, mais) => ({ esc: 1.03, z, y: .12, pescoco, ombro, quadril, perna: .24, ...mais });
export const BONECOS = {
  crianca: B([0, 1.06, .30], [.21, .93, .26], [0, .24, .30]),
  vo: B([0, 1.03, .40], [.24, .88, .42], [0, .24, .45], -.02),
  pescador: B([0, .98, .40], [.26, .80, .42], [0, .24, .45], -.04),
  robo: B([0, .96, .52], [.31, .80, .50], [0, .26, .52], -.06),
  sanfoneiro: B([0, 1.02, .46], [.30, .85, .45], [0, .22, .42], -.02),
  esqueleto: B([0, 1.0, .46], [.24, .86, .46], [0, .24, .46], -.04),
  mergulhador: B([0, .98, .32], [.22, .84, .34], [0, .24, .36]),
  astronauta: B([0, 1.08, .30], [.30, .92, .30], [0, .28, .30], .04),
  gato: B([0, 1.02, .25], [.22, .84, .28], [0, .24, .32], .06),
};
export const BACIAS = { bacia: { raio: 1.12, alto: .86, y: .02, gira: 0 } };
const guardado = new Map(), carregador = new THREE.TextureLoader();
export const temBarro = id => !!(BONECOS[id] || BACIAS[id]);
export const barro = id => guardado.get(id)?.pronto || null;
const tex = (u, cor) => carregador.loadAsync(u).then(t => { t.flipY = false; t.anisotropy = 4; if (cor) t.colorSpace = THREE.SRGBColorSpace; return t; });
export function trazBarro(id) {
  if (!temBarro(id)) return Promise.resolve(null); let g = guardado.get(id); if (g) return g.p;
  const u = `barro/${id}`, v = `?${VERSAO}`; g = { pronto: null }; guardado.set(id, g);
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
  const o = new THREE.SkinnedMesh(ge, mat); o.frustumCulled = false; o.bind(esq, new THREE.Matrix4()); base.add(o); const v = () => new THREE.Group(), P = { d, miolo, tronco: v(), cabeca: v(), bracos: [v(), v()], antes: [v(), v()], fio: v(), esc: b.esc, esq };
  P.assenta = (t, vel, noAr) => { tr.rotation.copy(P.tronco.rotation); ca.rotation.copy(P.cabeca.rotation); [be, bd].forEach((o, j) => { const s = j ? 1 : -1, a = s * P.bracos[j].rotation.z - .86; o.rotation.set(P.bracos[j].rotation.x + a * .75, s * a * .25, s * a * .75); }); pe.rotation.x = b.perna + (noAr ? .16 + Math.sin(t * 13) * .1 : Math.sin(t * 9) * .025 * vel) + P.tronco.rotation.x * .3; pe.rotation.y = P.tronco.rotation.y * .5; };
  return P;
}
export function bacia(id, g, mat) { const { ge } = barro(id), b = BACIAS[id], c = ge.clone(); c.userData = { semN: 1 }; c.computeBoundingBox(); const x = c.boundingBox, k = b.raio / ((x.max.z - x.min.z) / 2); c.translate(-(x.max.x + x.min.x) / 2, -x.min.y, -(x.max.z + x.min.z) / 2); c.scale(k, k * b.alto, k); c.translate(0, b.y, 0); g.add(new THREE.Mesh(c, mat)); }
