import * as THREE from 'three';
const lerp = (a, b, t) => a + (b - a) * t, C = h => new THREE.Color(h);
function matcap(pinta) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); pinta(x); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const macio = () => matcap(x => { x.fillStyle = '#5a5a68'; x.fillRect(0, 0, 128, 128); const g = x.createRadialGradient(46, 36, 4, 60, 62, 70); g.addColorStop(0, '#fff'); g.addColorStop(.5, '#d4d2d8'); g.addColorStop(.86, '#77758a'); g.addColorStop(1, '#b9bad6'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
const metal = () => matcap(x => { const g = x.createLinearGradient(0, 0, 26, 128); [[0, '#ffffff'], [.16, '#aab4c2'], [.3, '#3f4857'], [.37, '#f4f8ff'], [.44, '#8591a0'], [.6, '#262d3a'], [.74, '#717d8d'], [.82, '#e6edf6'], [.9, '#59636f'], [1, '#aeb9c6']].forEach(a => g.addColorStop(...a)); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
const FASES = [ // idade, altura, roupa, cabelo, curvatura das costas, cabelo volume
  [2, .62, '#f2b84b', '#2a1a14', .02, 1], [13, .84, '#4fa3a0', '#2a1a14', .06, 1.12], [25, 1.0, '#e8e2d2', '#23160f', .05, 1.05], [38, 1.03, '#5877a8', '#2b1d17', .1, .96],
  [50, 1.02, '#7a5a86', '#5c5350', .16, .92], [62, .99, '#5f6f5a', '#9a9692', .26, .88], [74, .94, '#8a7663', '#d6d4d0', .4, .84], [83, .9, '#a79c8d', '#f4f3f0', .52, .8]];
export function criarPessoa() {
  const g = new THREE.Group(), mm = macio(), me = metal(), M = (c, map = mm) => new THREE.MeshMatcapMaterial({ matcap: map, color: C(c) });
  const alu = M('#ffffff', me); alu.side = THREE.DoubleSide; const roupa = M('#f2b84b'), pele = M('#b9805e'), cab = M('#2a1a14'), calca = M('#4a5570'), cach = M('#d6352f'); cach.side = THREE.DoubleSide;
  const bacia = new THREE.Group(); g.add(bacia);
  const pts = [[0, .05], [.62, .05], [.72, .08], [.80, .19], [.83, .21], [.83, .25], [.89, .33], [.92, .35], [.92, .39], [.99, .5], [1.1, .52], [1.13, .56], [1.09, .6], [.97, .56], [.72, .15], [0, .1]].map(p => new THREE.Vector2(...p));
  const bowlG = new THREE.LatheGeometry(pts, 44), orig = bowlG.attributes.position.array.slice(); bacia.add(new THREE.Mesh(bowlG, alu));
  for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.TorusGeometry(.17, .035, 6, 14, Math.PI), alu); a.position.set(s * 1.1, .52, 0); a.rotation.set(-Math.PI / 2, 0, s < 0 ? Math.PI / 2 : -Math.PI / 2); bacia.add(a); }
  const corpo = new THREE.Group(); corpo.position.y = .12; g.add(corpo);
  const tronco = new THREE.Group(); corpo.add(tronco);
  const tor = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [.36, 0], [.42, .1], [.4, .36], [.43, .66], [.36, .84], [.16, .94], [0, .95]].map(p => new THREE.Vector2(...p)), 20), roupa); tor.scale.z = .78; tronco.add(tor);
  const cabeca = new THREE.Group(); cabeca.position.y = 1.16; tronco.add(cabeca);
  const cr = new THREE.Mesh(new THREE.SphereGeometry(.3, 20, 16), pele); cr.scale.set(.95, 1.06, 1); cabeca.add(cr);
  const cb = new THREE.Mesh(new THREE.SphereGeometry(.335, 20, 14, 0, 6.29, 0, 1.75), cab); cb.position.set(0, .03, .045); cb.rotation.x = .5; cabeca.add(cb);
  for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 8), pele); o.position.set(s * .29, -.03, -.02); o.scale.x = .6; cabeca.add(o); }
  const bracos = []; for (const s of [-1, 1]) { const o = new THREE.Group(); o.position.set(s * .4, .76, 0); const a = new THREE.Mesh(new THREE.CapsuleGeometry(.105, .42, 4, 10), roupa); a.position.y = -.24; o.add(a); const m = new THREE.Mesh(new THREE.SphereGeometry(.105, 10, 8), pele); m.position.y = -.56; o.add(m); o.rotation.z = s * .82; tronco.add(o); bracos.push(o); }
  for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.CapsuleGeometry(.14, .55, 4, 10), calca); a.position.set(s * .2, .2, -.42); a.rotation.x = Math.PI / 2 - .25; corpo.add(a); const p = new THREE.Mesh(new THREE.SphereGeometry(.14, 10, 8), M('#3a2c28')); p.position.set(s * .22, .34, -.86); p.scale.set(.85, 1.35, .8); corpo.add(p); }
  // cachecol: a única coisa que acompanha a pessoa a vida toda
  const gola = new THREE.Mesh(new THREE.TorusGeometry(.2, .085, 8, 18), cach); gola.rotation.x = Math.PI / 2; gola.position.y = .93; tronco.add(gola);
  const N = 9, fp = new Float32Array(N * 2 * 3), fi = []; for (let i = 0; i < N - 1; i++) { const a = i * 2; fi.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(fp, 3)); fg.setIndex(fi); const fita = new THREE.Mesh(fg, cach); fita.frustumCulled = false; tronco.add(fita); fita.position.set(.1, .92, .16);
  const sm = new THREE.Mesh(new THREE.CircleGeometry(1.5, 24), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { a: { value: .5 } }, vertexShader: 'varying vec2 v; void main(){ v=uv-.5; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 v; uniform float a; void main(){ gl_FragColor=vec4(.02,.02,.05,smoothstep(.5,.12,length(v))*a); }' })); sm.rotation.x = -Math.PI / 2;
  let amassos = 0, curv = 0;
  return {
    g, sombra: sm, bacia, corpo, tronco,
    idade(a) { let i = 0; while (i < FASES.length - 2 && a > FASES[i + 1][0]) i++; const A = FASES[i], B = FASES[i + 1], t = Math.min(1, Math.max(0, (a - A[0]) / (B[0] - A[0]))); const e = lerp(A[1], B[1], t); corpo.scale.setScalar(e); const cc = lerp(1.32, 1, Math.min(1, (a - 2) / 18)); cabeca.scale.setScalar(cc); cabeca.position.y = 1.14 + (cc - 1) * .3; roupa.color.set(A[2]).lerp(C(B[2]), t); cab.color.set(A[3]).lerp(C(B[3]), t); curv = lerp(A[4], B[4], t); cb.scale.setScalar(lerp(A[5], B[5], t)); cach.color.set('#dc2f2a').lerp(C('#a8706a'), Math.max(0, (a - 20) / 70)); },
    amassa(n) { amassos = n; const p = bowlG.attributes.position; for (let i = 0; i < p.count; i++) { let x = orig[i * 3], y = orig[i * 3 + 1], z = orig[i * 3 + 2], r = Math.hypot(x, z); if (n && r > .6) { const a = Math.atan2(z, x), k = Math.max(0, Math.cos(a - .8)) ** 6 * .34 + Math.max(0, Math.cos(a - 3.6)) ** 8 * .16; x *= 1 - k * (r - .5); z *= 1 - k * (r - .5); y += k * .35 * (r - .6); } p.setXYZ(i, x, y, z); } p.needsUpdate = true; bowlG.computeVertexNormals(); },
    passo(t, dt, { vx, noAr, vel, freio }) {
      const i = Math.min(1, dt * 10); tronco.rotation.x = lerp(tronco.rotation.x, (noAr ? .22 : -.06 - vel * .1) - curv * .9 + (freio ? .3 : 0) * -1, i); tronco.rotation.z = lerp(tronco.rotation.z, vx * .035, i); tronco.rotation.y = lerp(tronco.rotation.y, -vx * .02, i); cabeca.rotation.x = curv * .75 + (noAr ? .15 : 0); cabeca.rotation.y = -vx * .04;
      bracos.forEach((b, j) => { const s = j ? 1 : -1; const alvo = noAr ? s * (2.15 + Math.sin(t * 9 + j) * .12) : s * (.82 + (vx * s > 0 ? .12 : 0)); b.rotation.z = lerp(b.rotation.z, alvo, i * .8); });
      const L = .17; for (let k = 0; k < N; k++) { const q = k / (N - 1), o = Math.sin(t * 11 - k * .9) * .1 * q * (1 + vel), l = .1 - .03 * q; const y = (noAr ? .5 : .12) * q + o - (1 - vel) * q * .5, x = -vx * .05 * q * q * 2 + Math.cos(t * 7 - k * .7) * .06 * q; const z = k * L * (.55 + .5 * vel); fp.set([x - l, y, z, x + l, y + Math.sin(t * 9 - k) * .04, z], k * 6); } fg.attributes.position.needsUpdate = true; fg.computeVertexNormals();
    } };
}
