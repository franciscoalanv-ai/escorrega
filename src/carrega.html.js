// Abertura: a calçada da Beira Mar se monta pedra por pedra conforme o jogo carrega de verdade. Quem desce por ela é o boneco escolhido.
// O desenho roda num trabalhador à parte, então não engasga enquanto o jogo prepara o 3D.
(() => {
  const caixa = document.getElementById('carrega'), tela = caixa.querySelector('canvas'), calmo = matchMedia('(prefers-reduced-motion:reduce)').matches || localStorage.getItem('escorrega.calmo') === 'true';
  const obra = eu => {
    let c, x, W, H, D, s, P = [], F = 0, alvo = .1, t0 = 0, ult = 0, boneco = null, abre = null, fixo, fx, areia, luz, acabou = 0, calmo = false, figs, lado = 0, vF = 0, g = 0, prox = 0, bT = null, avisou = 0, pronta = 0; const vivas = [], pulos = []; const TT = Math.PI * 2;
    const rnd = (a => () => (a = Math.imul(a ^ a >>> 15, 2246822519) + 0x9e3779b9 | 0, ((a ^ a >>> 13) >>> 0) / 4294967296))(77), cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), sua = v => v * v * (3 - 2 * v);
    const trilha = y => W / 2 + Math.sin(y / H * 5.2 + .5) * Math.min(W * .2, 190);
    const cor = (a, k) => `rgb(${a.map(v => Math.round(cl(v * k, 0, 255))).join()})`;
    function monta() {
      s = cl(Math.min(W, H) / 15, 27, 50); const nx = Math.ceil(W / s) + 2, ny = Math.ceil(H / s) + 2, V = []; P = []; F = 0; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) V.push([(i - 1 + (rnd() - .5) * .42) * s, (j - 1 + (rnd() - .5) * .42) * s]);
      const larg = s * 4.6, amp = s * 1.9; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const q = [V[j * (nx + 1) + i], V[j * (nx + 1) + i + 1], V[(j + 1) * (nx + 1) + i + 1], V[(j + 1) * (nx + 1) + i]], cx = q.reduce((a, v) => a + v[0], 0) / 4, cy = q.reduce((a, v) => a + v[1], 0) / 4, escura = Math.sin((cx + Math.sin(cy / s * .62) * amp) / larg * Math.PI) > 0, k = .88 + rnd() * .2;
        P.push({ q: q.map(v => [v[0] - cx, v[1] - cy]), cx, cy, a: escura ? [47, 43, 52] : [238, 226, 203], k, t: cl(cy / H, 0, 1) * .86 + Math.min(.12, Math.abs(cx - trilha(cy)) / W * .2) + rnd() * .05, n: -1, g: (rnd() - .5) * 1.1, r: rnd() }); }
      areia = new OffscreenCanvas(256, 256); { const a = areia.getContext('2d'); a.fillStyle = '#c4a074'; a.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) { a.fillStyle = ['rgba(96,62,34,.20)', 'rgba(255,238,205,.26)', 'rgba(150,108,66,.22)'][i % 3]; const z = 1 + rnd() * 1.7; a.fillRect(rnd() * 256, rnd() * 256, z, z); } } areia = x.createPattern(areia, 'repeat'); luz = x.createLinearGradient(W * .15, 0, W * .8, H); luz.addColorStop(0, 'rgba(255,214,150,.30)'); luz.addColorStop(.5, 'rgba(255,170,90,.10)'); luz.addColorStop(1, 'rgba(70,24,60,.36)'); fixo = new OffscreenCanvas(W * D, H * D); fx = fixo.getContext('2d'); fx.scale(D, D); fx.fillStyle = areia; fx.fillRect(0, 0, W, H); P.sort((a, b) => a.t - b.t); folha();
    }
    const forma = (x, p, k) => { x.beginPath(); p.q.forEach((v, i) => x[i ? 'lineTo' : 'moveTo'](v[0] * k, v[1] * k)); x.closePath(); };
    // desenha a pedra uma vez só, num quadradinho da folha. Depois disso o quadro só cola figurinhas, que é barato em qualquer aparelho
    function pedra(x, p) {
      x.save(); x.scale(.86, .86); const ca = () => { x.beginPath(); const n = p.q.length; for (let i = 0; i < n; i++) { const a = p.q[i], b = p.q[(i + 1) % n]; x[i ? 'lineTo' : 'moveTo'](a[0] + (b[0] - a[0]) * .16, a[1] + (b[1] - a[1]) * .16); x.lineTo(a[0] + (b[0] - a[0]) * .84, a[1] + (b[1] - a[1]) * .84); } x.closePath(); };
      x.fillStyle = 'rgba(58,34,20,.5)'; x.save(); x.translate(1.4, 3); ca(); x.fill(); x.restore(); ca(); x.fillStyle = cor(p.a, p.k); x.fill(); x.save(); x.clip(); x.fillStyle = cor(p.a, p.k * 1.13); x.translate(-s * .07, -s * .1); x.scale(.9, .86); ca(); x.fill(); x.fillStyle = `rgba(${p.a[0] > 99 ? '120,92,60' : '190,180,200'},.16)`; for (let i = 0; i < 3; i++) x.fillRect((p.r * 7 * (i + 1) % 1 - .5) * s * .7, (p.r * 13 * (i + 2) % 1 - .5) * s * .7, s * .16, 1.6); x.restore(); x.restore();
    }
    function folha() {
      lado = Math.ceil(s * 1.75 * D); const col = Math.max(1, Math.floor(2048 / lado)); figs = new OffscreenCanvas(col * lado, Math.ceil(P.length / col) * lado); const f = figs.getContext('2d'); f.scale(D, D);
      P.forEach((p, i) => { p.fx = i % col * lado; p.fy = Math.floor(i / col) * lado; f.save(); f.translate((p.fx + lado / 2) / D, (p.fy + lado / 2) / D); pedra(f, p); f.restore(); });
    }
    function cola(x, p, e, ang, dy) { const c = Math.cos(ang) * e, n = Math.sin(ang) * e, m = lado / 2; x.setTransform(c, n, -n, c, p.cx * D, (p.cy + dy) * D); x.drawImage(figs, p.fx, p.fy, lado, lado, -m, -m, lado, lado); }
    const base = x => x.setTransform(D, 0, 0, D, 0, 0);
    function quadro(t) {
      if (!x || acabou) return; eu.requestAnimationFrame(quadro); t /= 1000; t0 ||= t; const real = t - (ult || t), dt = Math.min(1 / 15, real); ult = t; if (real) pulos.push([abre ? 2 : pronta ? 1 : 0, Math.round(real * 1000)]);
      g += dt; // relógio próprio: se o aparelho engasgar, a cena espera em vez de pular
      if (!abre && F < 1.12) { vF = Math.min(vF + dt * 1.5, .80 * cl((1.16 - F) * 5, .25)); F = Math.min(F + vF * dt, 1.12); }
      if (!pronta && F >= 1.12 && !vivas.length) { pronta = 1; eu.postMessage('montada'); }
      base(x); x.clearRect(0, 0, W, H);
      if (!abre) {
        x.drawImage(fixo, 0, 0, W, H); while (prox < P.length && P[prox].t <= F) { P[prox].n = g; vivas.push(P[prox++]); }
        let k = 0; for (const p of vivas) { const q = cl((g - p.n) / .34); if (q >= 1 || calmo) { cola(fx, p, 1, 0, 0); cola(x, p, 1, 0, 0); continue; } vivas[k++] = p; const e = sua(cl(q / .74)), b = q > .74 ? Math.sin((q - .74) / .26 * Math.PI) * .045 : 0; x.globalAlpha = cl(q * 5); cola(x, p, 1.5 - .5 * e + b, p.g * (1 - e), -s * 1.1 * (1 - e)); x.globalAlpha = 1; } vivas.length = k; base(x);
      }
      const T = s * 4.3; let bx, by, be = 1, ba = 1, ang = 0; { const y = cl(F * .93 - .1, -.2, .86) * H, y2 = y + 6; bx = trilha(y); by = y; ang = (trilha(y2) - bx) / 6 * -.22; }
      if (abre) {
        if (!abre.t) { abre.t = g || 1e-6; eu.postMessage('abriu'); } const q = g - abre.t, m = sua(cl(q / .46)); abre.x0 ??= bx; abre.y0 ??= by; bx = abre.x0 + (abre.x - abre.x0) * m; by = abre.y0 + (abre.y - abre.y0) * m; be = 1 + (abre.h / T - 1) * m; ang *= 1 - m; ba = 1 - cl((q - .46) / .2);
        if (!abre.l) { for (const p of vivas) cola(fx, p, 1, 0, 0); for (; prox < P.length; prox++) cola(fx, P[prox], 1, 0, 0); vivas.length = 0; abre.l = P.map(p => [p, .30 + Math.hypot(p.cx - abre.x, p.cy - abre.y) / Math.hypot(W, H) * .75]).sort((a, b) => a[1] - b[1]); abre.i = abre.f = 0; base(fx); }
        const l = abre.l; fx.globalCompositeOperation = 'destination-out'; while (abre.i < l.length && l[abre.i][1] <= q) { const p = l[abre.i++][0]; fx.save(); fx.translate(p.cx, p.cy); forma(fx, p, 1.05); fx.fill(); fx.restore(); } fx.globalCompositeOperation = 'source-over';
        while (abre.f < l.length && l[abre.f][1] + .36 <= q) abre.f++; x.drawImage(fixo, 0, 0, W, H); for (let i = abre.f; i < abre.i; i++) { const [p, z] = l[i], k = cl((q - z) / .36); cola(x, p, 1 - k * k, p.g * 2.4 * k, k * k * s * 1.7); } base(x);
        if (abre.f >= l.length) { acabou = 1; eu.postMessage({ fim: 1, pulos }); return; }
      }
      x.globalCompositeOperation = 'source-atop'; x.fillStyle = luz; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over';
      if (boneco && ba > 0) { bT ??= g; const w = T * be, bal = abre ? 0 : Math.sin(g * 7) * .035 * (.7 + .3 * cl((1.12 - F) * 6)); x.save(); x.globalAlpha = ba * cl((g - bT) * 5); x.translate(bx, by); x.fillStyle = 'rgba(40,22,14,.34)'; x.beginPath(); x.ellipse(w * .02, w * .40, w * .42, w * .12, 0, 0, TT); x.fill(); x.rotate(ang + bal); x.drawImage(boneco, -w / 2, -w / 2, w, w); x.restore(); }
    }
    eu.onmessage = async e => { const m = e.data; if (m.tela) { c = m.tela; W = m.W; H = m.H; D = m.D; calmo = m.calmo; c.width = W * D; c.height = H * D; x = c.getContext('2d'); monta(); eu.requestAnimationFrame(quadro); fetch(m.img).then(r => r.ok ? r.blob() : fetch(m.img2).then(r => r.blob())).then(b => createImageBitmap(b)).then(b => boneco = b).catch(() => {}); } if (m.p) alvo = Math.max(alvo, m.p); if (m.abre) { const espera = () => pronta || calmo ? abre = m.abre : setTimeout(espera, 30); espera(); } };
  };
  let w = null; const manda = (m, t) => w && w.postMessage(m, t); const D = Math.min(1.5, devicePixelRatio || 1), W = innerWidth, H = innerHeight, u = n => new URL(n, location.href).href; let pers = 'crianca'; try { pers = JSON.parse(localStorage.getItem('escorrega.pers')) || pers; } catch {}
  const m = { W, H, D, calmo, img: u(`desce/${pers}.webp?22`), img2: u('desce/crianca.webp?22') };
  try { const o = tela.transferControlToOffscreen(); w = new Worker(URL.createObjectURL(new Blob([`(${obra})(self)`], { type: 'text/javascript' }))); manda({ ...m, tela: o }, [o]); } catch { caixa.classList.add('liso'); w = null; }
  const l = document.querySelector('#menu .logo').cloneNode(true); caixa.append(l); let fora = 0;
  const some = () => { window.__abrindo = 0; if (!fora++) { caixa.remove(); w && w.terminate(); } }; const vai = () => { const b = document.querySelector('#menu .logo').getBoundingClientRect(), a = l.getBoundingClientRect(); if (b.width) l.style.transform = `translate(${b.left - a.left}px,${b.top - a.top}px) scale(${b.width / a.width})`; caixa.classList.add('abre'); };
  // primeiro a calçada se monta inteira, sem nada pesado junto. Só então o jogo começa: preparar o 3D segura a placa de vídeo, e com a cena parada isso não aparece
  let ligou = 0; const liga = () => { if (ligou) return; if (document.readyState === 'loading') return document.addEventListener('DOMContentLoaded', liga, { once: true }); /* sem isto, em rede lenta o texto do jogo chegava pela metade */ ligou = 1; requestAnimationFrame(() => setTimeout(() => { const j = document.getElementById('jogo'), s = document.createElement('script'); s.textContent = j.textContent; j.remove(); document.body.append(s); }, 30)); };
  if (w) { w.onmessage = e => { if (e.data === 'montada') liga(); else if (e.data === 'abriu') vai(); else { window.__pulos = e.data.pulos; some(); } }; w.onerror = () => { caixa.classList.add('liso'); w = null; liga(); }; setTimeout(liga, 2600); } else liga();
  window.__car = p => manda({ p });
  // o jogo avisa que terminou e onde o boneco está na tela: ele escorrega até lá e as pedras se abrem em volta
  window.__abre = q => { window.__abrindo = 1; manda({ p: 1 }); if (!w) { vai(); caixa.classList.add('foi'); setTimeout(some, 450); return; } setTimeout(() => manda({ abre: q || { x: W / 2, y: H * .55, h: 200 } }), 160); setTimeout(some, 8000); };
})();
