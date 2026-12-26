// Diamantes: a moeda rara. Só se ganha jogando e só compra as skins de `dia` em loja.js.
// Aqui também mora o cofre: quanto cada aparelho ganhou e gastou. Com ele, juntar dois aparelhos (código ou conta)
// soma o que os dois ganharam e não devolve o que já foi gasto.
import { TC } from './textos_c.js';
const num = v => Number.isFinite(+v) && +v > 0 ? Math.floor(+v) : 0, obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {}, lst = v => Array.isArray(v) ? v : [], diaOk = d => /^20\d\d-\d\d-\d\d$/.test(d || '');
const APELIDO = /^[\p{L}\p{N} _.-]{2,14}$/u;
export const limpaApelido = t => { const v = String(t || '').replace(/\s+/g, ' ').trim(); return APELIDO.test(v) ? v : ''; };
export const GEMA = '<svg class="gema-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 3h11L23 9.5 12 22.5 1 9.5z" fill="#6fd6ff" stroke="#1a1836" stroke-width="2.4" stroke-linejoin="round"/><path d="M6.5 3 8 9.5H1z" fill="#b9efff"/><path d="M6.5 3h11L16 9.5H8z" fill="#e9fbff"/><path d="M17.5 3 16 9.5h7z" fill="#8fe2ff"/><path d="M1 9.5h7l4 13z" fill="#55c2f2"/><path d="M8 9.5h8l-4 13z" fill="#8adfff"/><path d="M16 9.5h7l-11 13z" fill="#2f9fdc"/><path d="M6.5 3h11L23 9.5 12 22.5 1 9.5z" fill="none" stroke="#1a1836" stroke-width="2" stroke-linejoin="round"/></svg>';

// x: { B, J, L, guarda, FASES, hojeE, metros, salva, pinta, som(), mudou(), explica(item) }
export function criarDiamante(x) {
  const { B, L, guarda, FASES } = x, t = TC[L];
  let ap = guarda.le('aparelho', ''); if (!/^[a-z0-9]{8,12}$/.test(ap)) { ap = Array.from(crypto.getRandomValues(new Uint8Array(8)), b => (b % 36).toString(36)).join(''); guarda.poe('aparelho', ap); }
  B.dia = num(guarda.le('dia', 0)); let cofre = le(guarda.le('cofre', {})), pago = new Set(lst(guarda.le('dpago', []))), dhoje = guarda.le('dhoje', ''), metros = num(guarda.le('metros', 0));
  const novo = !guarda.le('dpago', null); // nunca abriu com diamantes: paga de uma vez o que a pessoa já tinha feito
  // cofre: { aparelho: [moedas ganhas, gastas, diamantes ganhos, gastos] }. Só cresce, então juntar é ficar com o maior de cada um
  function le(o) { const r = {}; for (const [k, v] of Object.entries(obj(o)).slice(0, 80)) if (/^[a-z0-9]{8,12}$/.test(k) && Array.isArray(v)) r[k] = [0, 1, 2, 3].map(i => num(v[i])); return r; }
  const soma = i => Object.values(cofre).reduce((a, v) => a + v[i] - v[i + 1], 0);
  function anota() { const c = cofre[ap] ??= [0, 0, 0, 0]; [[0, B.moedas], [2, B.dia]].forEach(([i, v]) => { const d = Math.round(v - soma(i)); if (d > 0) c[i] += d; else c[i + 1] -= d; }); }
  // ---- marcos: cada um paga uma vez só na vida, e quem já tinha feito antes de existir diamante também recebe
  const marcos = () => { const l = []; for (const F of FASES) { const e = B.est[F.id] || 0; if (e) l.push(['f:' + F.id, 1, 'fase']); if (e >= 3) l.push(['e:' + F.id, 2, 'estrelas']); } for (const c of B.cartas) l.push(['c:' + c, 1, 'carta']); return l.filter(m => !pago.has(m[0])); };
  function confere() { const l = marcos(), h = obj(guarda.le('hoje', {})); for (const [k, n] of l) { pago.add(k); B.dia += n; } if (h.d === x.hojeE() && lst(h.f).length >= 3 && dhoje !== h.d) { dhoje = h.d; B.dia++; l.push(['h', 1, 'missoes']); } return l.map(m => [m[1], m[2]]); }
  // ---- por descida: metros somados e o que rendeu
  let corrida = null, mpago = 0, rendeu = {}, dentro = false;
  function fecha() { // roda dentro de salva()
    if (dentro) return; dentro = true;
    if (x.J.grava !== corrida) { corrida = x.J.grava; mpago = 0; rendeu = {}; } if (x.J.modo !== 'menu' && x.J.modo !== 'abre' && x.J.grava) { const m = x.metros(); if (m > mpago) { metros += m - mpago; mpago = m; } }
    const g = confere(); anota(); poe(); dentro = false; if (g.length) avisa(g); mostra(); x.mudou();
  }
  const poe = () => { guarda.poe('dia', B.dia); guarda.poe('cofre', cofre); guarda.poe('dpago', [...pago]); guarda.poe('dhoje', dhoje); guarda.poe('metros', metros); };
  function ganha(n = 1, motivo = 'pista') { n = num(n); if (!n) return; B.dia += n; x.salva(); avisa([[n, motivo]]); }
  // ---- tela: saldos, aviso e a linha no fim da descida
  const av = document.createElement('div'); av.id = 'avisod'; av.setAttribute('role', 'status'); document.body.append(av); const fimL = document.createElement('p'); fimL.className = 'rendeu'; fimL.hidden = true; document.querySelector('#fim .l').before(fimL);
  const fila = []; let mostrando = 0; const frase = l => [...new Set(l.map(m => t.mot[m[1]] || ''))].filter(Boolean).join(', '), html = (el, n, s) => { el.innerHTML = GEMA; const b = document.createElement('b'); b.textContent = '+' + n; el.append(b, s ? ' ' + s : ''); };
  function avisa(l) { if (x.J.modo !== 'menu' && x.J.modo !== 'abre') { for (const [n, m] of l) rendeu[m] = (rendeu[m] || 0) + n; } fila.push([l.reduce((a, m) => a + m[0], 0), frase(l)]); mostra(); if (!mostrando) proximo(); }
  function proximo() { const f = fila.shift(); mostrando = !!f; if (!f) { av.className = ''; return; } html(av, f[0], f[1]); av.className = ''; void av.offsetWidth; av.className = 'v'; setTimeout(() => { av.className = ''; setTimeout(proximo, 260); }, 2300); }
  const fmt = n => n.toLocaleString(L === 'pt' ? 'pt-BR' : 'en');
  function mostra() { document.querySelectorAll('[data-dia]').forEach(e => { e.textContent = fmt(B.dia); }); document.querySelectorAll('[data-moedas]').forEach(e => { e.textContent = fmt(B.moedas); }); const r = Object.entries(rendeu); fimL.hidden = !r.length; if (r.length) html(fimL, r.reduce((a, m) => a + m[1], 0), frase(r.map(m => [m[1], m[0]]))); }
  // ---- levar e juntar
  const tempos = () => { const r = {}; for (const [k, v] of Object.entries(obj(guarda.le('rec', {})))) if (/^f_\w+$/.test(k) && num(v?.t)) r[k] = { t: +(+v.t).toFixed(2) }; else if ((k === 'veloz' || k === 'voo') && num(v?.m)) r[k] = { m: num(v.m) }; return r; };
  const maisNovo = (a, b) => !diaOk(b?.[0]) ? a : !diaOk(a[0]) || b[0] > a[0] ? b : a[0] === b[0] ? [a[0], Math.max(a[1], b[1])] : a;
  const seq = (k, c) => { const o = obj(guarda.le(k, {})); return [o[c] || '', num(o.n)]; };
  return {
    fecha, ganha, avisa, mostra, get metros() { return metros; }, get pago() { return pago; },
    inicia() { const l = novo ? marcos() : []; if (l.length) l.forEach(m => { pago.add(m[0]); B.dia += m[1]; }); fecha(); if (l.length) avisa([[l.reduce((a, m) => a + m[1], 0), 'antes']]); mostra(); },
    // 7 presentes diários seguidos: chamada logo depois de guardar o presente do dia
    presente() { const n = num(guarda.le('presente', {}).n); if (n && n % 7 === 0) ganha(2, 'presente'); },
    botao(o, b) { b.classList.add('gema'); b.disabled = false; b.textContent = B.dia < o.dia ? t.faltaDia(o.dia - B.dia) : x.J.conf === o.id && performance.now() - x.J.confT < 3500 ? t.confDia(o.dia) : t.porDia(o.dia); },
    // devolve true quando o item já é da pessoa. Dois toques, como nas moedas
    compra(o) { if (B.tem.has(o.id)) return true; if (B.dia < o.dia) { x.explica(o); return false; } const a = performance.now(); if (x.J.conf === o.id && a - x.J.confT < 350) return false; if (x.J.conf !== o.id || a - x.J.confT > 3500) { x.J.conf = o.id; x.J.confT = a; x.pinta(); setTimeout(() => { if (x.J.modo === 'menu') x.pinta(); }, 3600); return false; } x.J.conf = ''; B.dia -= o.dia; B.tem.add(o.id); x.som().compra(); x.J.pop = 1.6; return true; },
    leva() { anota(); return { dia: B.dia, cofre, dpago: [...pago], dhoje, metros, rec: tempos(), dias: seq('dias', 'u'), presente: seq('presente', 'd'), hoje: [guarda.le('hoje', {}).d || '', lst(guarda.le('hoje', {}).f)], apelido: [guarda.le('apelido', ''), num(guarda.le('apelidoEm', 0))] }; },
    // roda dentro de traz(), antes de os contadores de missão subirem
    junta(o) {
      anota(); if (o.cofre) { for (const [k, v] of Object.entries(le(o.cofre))) cofre[k] = v.map((n, i) => Math.max(n, cofre[k]?.[i] || 0)); B.moedas = Math.max(0, soma(0)); B.dia = Math.max(0, soma(2)); } else B.moedas = Math.max(B.moedas, num(o.moedas));
      lst(o.dpago).forEach(k => /^[fec]:\w+$/.test(k) && pago.add(k)); if (diaOk(o.dhoje) && o.dhoje > dhoje) dhoje = o.dhoje; metros = Math.max(metros, num(o.metros));
      const R = obj(guarda.le('rec', {})); for (const [k, v] of Object.entries(obj(o.rec))) if (/^f_\w+$/.test(k) && +v?.t > 5 && !(R[k]?.t <= +v.t)) R[k] = { g: [], ...R[k], t: +v.t }; else if ((k === 'veloz' || k === 'voo') && num(v?.m) > num(R[k]?.m)) R[k] = { g: [], ...R[k], m: num(v.m) }; guarda.poe('rec', R);
      { const [u, n] = maisNovo(seq('dias', 'u'), lst(o.dias)); if (u) guarda.poe('dias', { u, n: num(n) }); } { const [d, n] = maisNovo(seq('presente', 'd'), lst(o.presente)); if (d) guarda.poe('presente', { d, n: num(n) }); }
      // as missões de hoje contam só o que foi feito hoje: a base sobe junto com o contador que chegou
      const h = obj(guarda.le('hoje', {})); if (h.d) { h.base = obj(h.base); for (const k in h.base) h.base[k] += Math.max(0, num(o.mis?.[k]) - num(B.mis[k])); if (o.hoje?.[0] === h.d) h.f = [...new Set([...lst(h.f), ...lst(o.hoje[1])])]; guarda.poe('hoje', h); }
      const a = lst(o.apelido), v = limpaApelido(a[0]); if (v && (!guarda.le('apelido', '') || num(a[1]) > num(guarda.le('apelidoEm', 0)))) { guarda.poe('apelido', v); guarda.poe('apelidoEm', num(a[1])); }
    },
  };
}
