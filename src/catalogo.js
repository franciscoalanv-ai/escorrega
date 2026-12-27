// Catálogo da Turma e das Bacias: o boneco em 3D em cima, todo mundo lado a lado embaixo, separado por grupo. E a vista de conjuntos.
import { Vector3 } from 'three';
import { TC } from './textos_c.js';
import { GEMA } from './diamante.js';
import { PERSONAGENS, ESCORREGADORES, CONJUNTOS, RAR } from './loja.js';
import { emblema } from './lojinha.js';
const CSS = `
.gema-i{width:1.15em;height:1.15em;flex:none;overflow:visible;vertical-align:-.2em}
#saldo{position:relative;display:flex;align-items:center;gap:9px;background:none;border:0;padding:4px 0 0;pointer-events:auto;text-align:right;color:inherit}
#saldo .din{padding:0!important;font-size:25px!important;gap:7px!important;justify-content:flex-end}#saldo .din::before{width:23px;height:23px}#saldo .cols{display:grid;gap:5px}
.din.dg::before{display:none}.din.dg .gema-i{width:25px;height:25px}
#saldo .cara{width:54px;height:54px;border-radius:50%;border:3px solid var(--az);background:radial-gradient(circle at 50% 30%,#8c6ad0,#3f2670 78%);box-shadow:0 3px 0 var(--az),inset 0 0 0 2px #ffc94a;overflow:hidden;flex:none;display:grid;place-items:center}#saldo .cara img{width:100%;height:100%;object-fit:cover;margin:0}
#saldo:active .cara{transform:translateY(3px);box-shadow:inset 0 0 0 2px #ffc94a}
#adins{display:grid;gap:6px;justify-items:end}#adins .din{font-size:24px;padding-top:6px}#adins .dg{padding-top:0}
#avisod{position:fixed;left:50%;top:calc(var(--topo) + 74px);z-index:9;display:flex;align-items:center;gap:6px;width:max-content;max-width:calc(100% - 32px);padding:7px 16px 8px 12px;border-radius:99px;border:3px solid var(--az);background:#e9fbff;color:#123a63;font-size:16px;line-height:1.15;pointer-events:none;opacity:0;visibility:hidden;transform:translate(-50%,-16px) scale(.8);transition:opacity .22s,transform .3s cubic-bezier(.3,1.7,.5,1),visibility .22s;box-shadow:0 4px 0 var(--az)}
#avisod.v{opacity:1;visibility:visible;transform:translate(-50%,0)}#avisod b{font-family:var(--tit);font-weight:400;font-size:20px}#avisod .gema-i{width:26px;height:26px}
#fim .rendeu{display:flex;align-items:center;gap:6px;margin:0;padding:5px 14px 6px 10px;border-radius:99px;background:#e9fbff;color:#123a63;font-size:16px;line-height:1.2}#fim .rendeu b{font-family:var(--tit);font-weight:400}#fim .rendeu .gema-i{width:22px;height:22px}
.go.gema{background:#8fe2ff;box-shadow:inset 0 -5px 0 #3aa3da,inset 0 3px 0 #dff7ff,0 4px 0 var(--az)}@media(hover:hover){.go.gema:enabled:hover{background:#aeeaff}}.go.gema:active{box-shadow:inset 0 2px 0 rgba(26,24,54,.25)}
@media(max-aspect-ratio:11/10){#topo h1{width:clamp(150px,49vw,300px)}}

/* painel do catálogo: mesma família da vitrine do passe */
#menu.cat #painel{background:#2b1650;border-color:var(--az);box-shadow:inset 0 3px 0 #ffc94a,0 5px 0 var(--az);color:#fff;padding:10px 12px 0;flex:0 1 auto;max-height:53%;width:min(460px,100%)}#menu.cat #topo h1{visibility:hidden}
#menu.cat #linha{position:absolute;left:0;right:0;bottom:calc(100% + 3px);align-items:flex-start;padding:22px 4px 7px;pointer-events:none;width:auto;color:#fff}
#menu.cat #linha::before{content:'';position:absolute;inset:0 -14px -30px;z-index:-1;background:linear-gradient(transparent,rgba(30,14,54,.2) 45%,rgba(30,14,54,.5))}
#menu.cat #linha .seta{pointer-events:auto;color:var(--az)}#menu.cat #oq{font-size:27px;text-shadow:0 3px 0 #1a1836,0 0 12px rgba(30,14,54,.8);line-height:1;padding-top:7px}#menu.cat #desc{font-size:16px;line-height:1.2;margin:7px -50px 0;text-shadow:0 1px 3px #1a0c22,0 0 8px #1a0c22}
#menu.cat #est,#menu.cat #pts,#menu.cat #mis{display:none}
#cat{width:100%;min-height:0;flex:0 1 auto!important;display:flex;flex-direction:column}
#ctopo{display:flex;gap:8px;align-items:stretch;flex:none;margin-bottom:8px}#ctopo button{min-height:46px;border-radius:15px;border:2.5px solid #5b3c8a;background:#2c184c;color:#fff;font-size:15px;line-height:1.1;padding:2px 12px}
#cpar{flex:1;min-width:0;display:flex;align-items:center;gap:7px;text-align:left;padding:2px 10px 2px 4px!important}#cpar img{width:40px;height:40px;flex:none}#cpar span{font-size:12.5px;color:#d9ccf5;display:block}#cpar b{font-weight:600;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#cpar div{min-width:0}#cpar .no{filter:brightness(.5) saturate(.6)}
#cpar[disabled]{border-color:transparent;background:none;cursor:default;font-size:14px;padding-left:6px!important}
#cconj{flex:none;display:flex;align-items:center;gap:7px}#cconj[aria-pressed=true]{background:var(--am);border-color:#ffe39a;color:var(--az)}#cconj svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:3}
#crola{flex:0 1 auto;min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#6a4aa6 transparent;position:relative;margin:0 -5px;padding:0 5px 6px}
#crola h3.gr{display:flex;align-items:center;gap:7px}
#crola h3{position:sticky;top:0;z-index:2;font-family:var(--tit);font-size:16px;line-height:1.1;text-align:left;color:#ffd873;margin:0 -5px;padding:5px 8px 6px;background:linear-gradient(#2b1650 84%,rgba(43,22,80,0))}
.cg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px;margin-bottom:7px}
.ck{position:relative;display:flex;flex-direction:column;align-items:center;min-width:0;border:2.5px solid #5b3c8a;border-radius:16px;background:radial-gradient(circle at 50% 34%,#6a4aa6,#35205c 72%);padding:3px 2px 5px;color:#fff;line-height:1.1;scroll-margin:32px 0 8px}
.ck img{width:min(66px,100%);height:auto;aspect-ratio:1}.ck>b{font-weight:600;font-size:13px;letter-spacing:-.005em;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 1px}
.ck .rt{width:100%;border-radius:12px;object-fit:cover;margin-bottom:3px}.ck.on .rt{box-shadow:0 0 0 2px #ffc94a}.ck.raro{background:radial-gradient(circle at 50% 34%,#3f9fd8,#1d3f7c 74%);border-color:#7fd6ff}.ck.on{border-color:#ffc94a;background:radial-gradient(circle at 50% 34%,#c98a2a,#5a2c5c 78%);box-shadow:0 0 0 2px #ffc94a}
.tg{display:inline-flex;align-items:center;gap:3px;margin-top:3px;min-height:19px;border-radius:99px;font-size:12.5px;line-height:1;padding:1px 7px 2px;background:rgba(20,10,40,.62);white-space:nowrap;font-variant-numeric:lining-nums tabular-nums}
.tg.uso{background:var(--am);color:var(--az)}.tg.tem{background:#1f7a5c}.tg.reais{background:#fbf7ee;color:var(--az)}.tg.temp{background:#c9401a;padding:1px 5px 2px;font-size:12px}.tg i{width:12px;height:12px;border-radius:50%;background:radial-gradient(circle,#ffd98a 0 26%,var(--am) 28% 52%,#e88f00 54%);flex:none}.tg .gema-i{width:13px;height:13px}
.cp{display:flex;align-items:center;gap:8px;font-size:15px;line-height:1.2;text-align:left;color:#ffe3a6;padding:0 4px 4px}.cp i{width:24px;height:24px;border-radius:50%;background:radial-gradient(circle,#ffd98a 0 26%,var(--am) 28% 52%,#e88f00 54%);border:2.5px solid var(--az);flex:none}
.cg.pares{grid-template-columns:repeat(2,minmax(0,1fr))}.cx{padding:6px 4px 7px}.cx .dupla{display:flex;width:100%;justify-content:center;align-items:flex-start;gap:2px}.cx .dupla>span{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center}.cx .dupla img{width:min(64px,100%)}.cx .dupla .no img{filter:brightness(.6) saturate(.55)}.cx .dupla>em{font:400 20px/64px var(--tit);color:#ffd873;flex:none}.cx>b{font-family:var(--tit);font-weight:400;font-size:15px;order:-1;padding:2px 4px 1px;max-width:100%}.cx.cheio{border-color:#4fd1a0}.cx.on{border-color:#ffc94a}.cx.trio{grid-column:1/-1}.cx.trio small{font-size:13.5px;line-height:1.2;color:#ffe3a6;margin-top:5px;padding:0 8px;text-wrap:balance}
#menu.cat #go{margin-top:8px;min-height:50px;flex:none}#menu.cat #abas{margin-top:12px}#menu.cat .go:disabled{background:#cfc3e6;color:#3a2a5c}
#menu.cat #desc[data-gire]::after{content:attr(data-gire);display:block;font-size:13.5px;color:#ffe3a6;margin-top:3px}
.folhac{position:fixed;inset:0;z-index:8;display:grid;place-items:center;padding:16px;background:rgba(20,10,40,.78)}
.folhac>div{width:min(420px,100%);max-height:100%;overflow:auto;background:linear-gradient(#2c5fa8,#1b2a66 75%);border:3px solid var(--az);border-radius:26px;box-shadow:inset 0 3px 0 #9fe6ff,0 6px 0 var(--az);padding:20px 16px 18px;color:#fff;text-align:center}
.folhac h2{font-family:var(--tit);font-size:27px;line-height:1.05;text-wrap:balance}.folhac>div>p{font-size:16px;line-height:1.3;margin-top:7px;text-wrap:balance}.folhac .fl{color:#ffe39a}.folhac ul{list-style:none;margin:14px 0 16px;padding:0;display:grid;gap:6px;text-align:left}
.folhac li{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:10px;background:rgba(10,16,54,.42);border-radius:14px;padding:7px 12px 7px 8px;font-size:15.5px;line-height:1.2;min-height:46px}.folhac li b{display:flex;align-items:center;gap:4px;font-family:var(--tit);font-weight:400;font-size:19px;min-width:46px}.folhac li b .gema-i{width:24px;height:24px}.folhac li span{font-size:14px;color:#bfe9ff;white-space:nowrap;font-variant-numeric:lining-nums tabular-nums}
@media(max-height:720px) and (max-aspect-ratio:11/10){#menu.cat #painel{max-height:54%;padding-top:7px}#menu.cat #desc[data-gire]::after{display:none}#ctopo{margin-bottom:5px}#menu.cat #go{margin-top:5px;min-height:46px}#menu.cat #abas{margin-top:8px}.ck img:not(.rt){width:min(56px,100%)}#menu.cat #oq{font-size:23px;padding-top:9px}#menu.cat #desc{font-size:15px}#menu.cat #linha{padding-top:10px}}
@media(max-width:374px){.ck>b{font-size:12px;letter-spacing:-.02em}.cx>b{font-size:14px}.tg.temp{font-size:12px;padding:1px 3px 2px;letter-spacing:-.02em}#saldo .din{font-size:22px!important}#saldo .cara{width:48px;height:48px}#saldo .cara img{width:100%;height:100%;object-fit:cover;margin:0}#saldo{gap:6px}#abas button{font-size:15px}}
@media(min-aspect-ratio:11/10){#menu.cat #painel{width:clamp(320px,44vw,470px);max-height:calc(100% - 100px)!important}#menu.cat #linha{position:fixed;left:0;right:calc(clamp(320px,44vw,470px) + 24px);bottom:calc(var(--pe) + 56px);padding:22px 16px 6px}#menu.cat #linha::before{inset:-20px 0 -60px;background:radial-gradient(ellipse 62% 66% at 50% 52%,rgba(30,14,54,.72),transparent)}#menu.cat #oq{padding-top:4px}}
@media(max-height:520px) and (min-aspect-ratio:11/10){#menu.cat #painel{max-height:calc(100% - 25px)!important;padding-top:8px}#menu.cat #abas{margin-top:8px}#menu.cat #go{margin-top:5px;min-height:44px}#ctopo{margin-bottom:4px}#ctopo button{min-height:44px}#menu.cat #oq{font-size:23px}#menu.cat #desc{font-size:15px}#saldo{padding:0}#topo:has(#saldo) h1{width:min(170px,100%)}#saldo .cara{width:46px;height:46px}#saldo .cara img{width:100%;height:100%;object-fit:cover;margin:0}#saldo .cols{display:flex;gap:12px}#saldo{flex-direction:row-reverse}.folhac ul{grid-template-columns:1fr 1fr;margin:10px 0}.folhac>div{width:min(700px,100%);padding:12px 14px}}
`;
export const poeCss = t => { const e = document.createElement('style'); e.textContent = t; document.head.append(e); };
const el = (o, c, ...f) => { const e = document.createElement(o); if (c) e.className = c; e.append(...f); return e; }, tx = (o, t, c = '') => el(o, c, t);

// x: { B, J, L, T, idx, eu, raizF, cam, PODER, guarda, dia(), caixa, anda, aba, pinta, salva, som(), hojeM, CARTAS, FASES }
export function criarCatalogo(x) {
  const { B, J, L, T, idx, eu, cam, guarda } = x, t = TC[L], $ = s => document.querySelector(s), fmt = n => n.toLocaleString(L === 'pt' ? 'pt-BR' : 'en'); poeCss(CSS);
  const LI = { pers: PERSONAGENS, esc: ESCORREGADORES }, acha = id => PERSONAGENS.find(o => o.id === id) || ESCORREGADORES.find(o => o.id === id), eCat = () => J.aba === 'pers' || J.aba === 'esc', tem = id => B.tem.has(id), TRIO = ['sanfoneiro', 'zabumbeira', 'trianguleiro'];
  const retr = id => { const i = mini(id); i.src = `${x.raizF}retratos/${id}.webp?${VERSAO}`; i.className = 'rt'; i.loading = 'lazy'; return i; }, mini = id => Object.assign(document.createElement('img'), { src: `${x.raizF}mini/${id}.webp?${VERSAO}`, alt: '', width: 160, height: 160, decoding: 'async', draggable: false }), curto = o => t.curto[o.id] || o[L], pode = o => x.PODER.some(k => o[k]);
  // a ordem da tela é a dos grupos, e as setas andam por ela
  const custo = o => (o.dia || 0) * 1e3 + (o.preco || 0), grupos = a => ['h', 'l', 'r', 'i', 'c'].map(k => ({ k, n: RAR[k][L], l: LI[a].filter(o => o.rar === k).sort((p, q) => custo(q) - custo(p)) })), G = { pers: grupos('pers'), esc: grupos('esc') }, ordem = a => G[a].flatMap(g => g.l);
  // ---- peças fixas
  const cat = el('div'), topo = el('div'), par = el('button'), bc = el('button'), rola = el('div'); cat.id = 'cat'; topo.id = 'ctopo'; par.id = 'cpar'; bc.id = 'cconj'; rola.id = 'crola'; bc.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8.5" cy="12" r="6"/><circle cx="15.5" cy="12" r="6"/></svg>'; bc.append(t.conj); topo.append(par, bc); cat.append(topo, rola); $('#mis').before(cat); cat.hidden = true;
  { const c = $('#cart'), s = el('button'), cols = el('span', 'cols'), d = el('span', 'din dg'), v = el('span'); s.id = 'saldo'; c.before(s); d.innerHTML = GEMA; v.dataset.dia = ''; d.append(v); cols.append(c, d); s.append(cols, el('span', 'cara')); s.onclick = () => x.perfil(); const a = $('#adin'), as = el('div'), ad = el('div', 'din dg'), av = el('span'); as.id = 'adins'; a.before(as); av.dataset.dia = ''; ad.innerHTML = GEMA; ad.append(av); as.append(a, ad); }
  let salto = 0, conj = null, tela = '', dentro = false; const cartas = new Map(); // conj: null na grade, ou o conjunto escolhido
  const etiqueta = o => { const u = B.pers === o.id || B.esc === o.id, e = (c, ...f) => el('span', 'tg ' + c, ...f); if (u) return e('uso', t.uso); if (tem(o.id)) return e('tem', t.tem); if (o.passe) return e('temp', t.passe); if (o.dia) { const s = e(''); s.innerHTML = GEMA; s.append(fmt(o.dia)); return s; } return e('', el('i'), fmt(o.preco)); };
  const chaveC = c => c.p + '+' + c.e, falta = c => [c.p, c.e].filter(i => !tem(i));
  function monta() {
    const quer = conj ? 'conj' : J.aba; if (tela === quer) return; tela = quer; cartas.clear();
    if (!conj) rola.replaceChildren(...G[J.aba].flatMap(g => [el('h3', 'gr e' + g.k, emblema(g.k), g.n), el('div', 'cg', ...g.l.map(o => { const b = el('button', 'ck k' + o.rar + ' e' + o.rar, emblema(o.rar), retr(o.id), tx('b', curto(o)), el('span')); b.onclick = () => vai(o); cartas.set(o.id, b); return b; }))]));
    else { const l = [[], [], []]; for (const c of CONJUNTOS) l[falta(c).length].push(c); const k = TRIO.map(acha), tr = el('button', 'ck cx trio', el('span', 'dupla', ...k.map(o => el('span', '', mini(o.id), el('span')))), tx('b', t.trioN), tx('small', t.trioP)); tr.onclick = () => { conj = null; J.aba === 'pers' || x.aba('pers'); vai(k.find(o => !tem(o.id)) || k[0]); }; cartas.set('trio', tr);
      rola.replaceChildren(el('p', 'cp', el('i'), t.premio), ...[t.prontos, t.um, t.dois].flatMap((n, i) => l[i].length ? [tx('h3', `${n} (${l[i].length})`), el('div', 'cg pares', ...l[i].map(c => { const b = el('button', 'ck cx', el('span', 'dupla', el('span', '', mini(c.p), el('span')), tx('em', '+'), el('span', '', mini(c.e), el('span'))), tx('b', c[L])); b.onclick = () => escolhe(c); b.setAttribute('aria-label', `${c[L]}: ${t.conjD(acha(c.p)[L], acha(c.e)[L])}`); cartas.set(chaveC(c), b); return b; }))] : []), el('div', 'cg pares', tr)); conj.ordem = l.flat(); }
    rola.scrollTop = 0;
  }
  const vista = (b, topo) => { if (!b) return; const r = rola.getBoundingClientRect(), q = b.getBoundingClientRect(); if (topo || q.top < r.top + 28) rola.scrollTop += q.top - r.top - 32; else if (q.bottom > r.bottom) rola.scrollTop += q.bottom - r.bottom + 8; };
  // mostra no 3D exatamente o item tocado
  function vai(o) { conj = null; const l = LI[J.aba]; dentro = true; x.anda(l.indexOf(o) - idx[J.aba]); dentro = false; }
  function escolhe(c) { conj = Object.assign(conj || {}, { c }); idx.pers = PERSONAGENS.findIndex(o => o.id === c.p); idx.esc = ESCORREGADORES.findIndex(o => o.id === c.e); eu.vestir(c.p); eu.usar(c.e); J.pop = 1; J.giraT = 0; J.vg = 0; x.pinta(); }
  bc.onclick = () => { if (conj) { conj = null; veste(); x.pinta(); } else { const o = LI[J.aba][idx[J.aba]], k = J.aba === 'pers' ? 'p' : 'e'; escolhe(CONJUNTOS.find(c => c[k] === o.id && (k === 'p' || c.p === B.pers)) || CONJUNTOS.find(c => c[k] === o.id) || CONJUNTOS[0]); } };
  // na grade só o item da aba muda; o resto é o que a pessoa está usando
  function veste() { if (J.aba === 'pers') { idx.esc = ESCORREGADORES.findIndex(o => o.id === B.esc); eu.usar(B.esc); } else { idx.pers = PERSONAGENS.findIndex(o => o.id === B.pers); eu.vestir(B.pers); } }
  function irPar(id) { const p = PERSONAGENS.some(o => o.id === id), eraP = J.aba === 'pers' ? LI.pers[idx.pers].id : null, eraE = J.aba === 'esc' ? LI.esc[idx.esc].id : null; conj = null; x.aba(p ? 'pers' : 'esc'); if (eraP) eu.vestir(eraP); if (eraE) eu.usar(eraE); vai(acha(id)); }
  function pintaPar(o) { const c = CONJUNTOS.find(c => J.aba === 'pers' ? c.p === o.id : c.e === o.id && c.p === B.pers) || CONJUNTOS.find(c => c.e === o.id || c.p === o.id), id = c && (J.aba === 'pers' ? c.e : c.p); par.disabled = !id; if (!id) { par.replaceChildren(t.premio); return; } const im = mini(id); if (!tem(id)) im.className = 'no'; par.replaceChildren(im, el('div', '', tx('span', t.par), tx('b', acha(id)[L]))); par.onclick = () => irPar(id); }
  const linhaDe = o => TRIO.includes(o.id) ? t.trio : pode(o) ? o['d' + L] : t.soEstilo;
  // ---- explicação dos diamantes
  function explica(o) { const f = $('#comodia') || el('div', 'folhac'), D = x.dia(), n3 = Object.values(B.est).filter(e => e >= 3).length, NF = x.FASES.length, h = x.hojeM().l.filter(m => m.ok).length, pr = guarda.le('presente', { n: 0 }).n || 0, onde = document.activeElement; f.id = 'comodia'; f.setAttribute('role', 'dialog'); f.setAttribute('aria-modal', 'true'); f.setAttribute('aria-labelledby', 'cdt');
    const ti = tx('h2', t.comoT), v = [[1, t.de(x.FASES.filter(F => B.est[F.id]).length, NF)], [2, t.de(n3, NF)], [1, t.de(B.cartas.length, Object.keys(x.CARTAS).length)], [1, t.de(h, 3)], [2, t.de(pr % 7, 7)], [1, '']]; ti.id = 'cdt'; const ok = tx('button', t.entendi, 'go gema'); ok.onclick = () => { f.remove(); onde?.focus?.({ preventScroll: true }); }; f.onclick = e => { if (e.target === f) ok.onclick(); };
    f.replaceChildren(el('div', '', ti, ...(o ? [tx('p', t.faltaItem(o.dia - B.dia, o[L]), 'fl')] : []), tx('p', t.comoD), el('ul', '', ...t.como.map((c, i) => { const b = el('b'); b.innerHTML = GEMA; b.append(v[i][0]); return el('li', '', b, c, tx('span', v[i][1])); })), ok)); document.body.append(f); D.mostra(); ok.focus({ preventScroll: true }); }
  // com um diálogo daqui aberto, o teclado é dele
  addEventListener('keydown', e => { const f = $('#comodia') || ($('#perfil')?.hidden === false ? $('#perfil') : null); if (!f) return; e.stopImmediatePropagation(); if (e.code === 'Escape') { e.preventDefault(); (f.querySelector('.sai') || f.querySelector('.go')).click(); return; } if (e.code === 'Tab') { const l = [...f.querySelectorAll('button,input,textarea,a')].filter(b => !b.disabled && b.offsetParent), i = l.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === l.length - 1) { e.preventDefault(); l[e.shiftKey ? l.length - 1 : 0]?.focus(); } } }, true);
  function saldo() { const s = $('#saldo'), c = s.querySelector('.cara'); const fo = x.foto(); if (c.dataset.id !== fo) { c.dataset.id = fo; { const im = mini(fo); im.src = `${x.raizF}retratos/${fo}.webp?${VERSAO}`; c.replaceChildren(im); } } s.setAttribute('aria-label', t.saldo(fmt(B.moedas), fmt(B.dia))); }
  const dica = () => { const d = $('#desc'); if (guarda.le('girou', 0)) delete d.dataset.gire; else d.dataset.gire = t.gire; };
  let des = 0, faixa = null; const alvo = new Vector3();
  function mede() { const q = $('#painel').getBoundingClientRect(), deit = innerWidth > innerHeight * 1.1, a = deit ? 14 : $('#topo').getBoundingClientRect().bottom + 4, b = $('#oq').getBoundingClientRect().top + 16; faixa = { cx: deit ? (innerWidth < 900 ? q.left * .62 : q.left / 2) : innerWidth / 2, cy: (a + b) / 2, h: Math.max(60, b - a) }; }
  addEventListener('resize', () => { faixa = null; });
  return {
    explica, saldo, vaiItem: id => { salto = 1; vai(acha(id)); },
    // troca de aba: a aba já limpou a outra prova; aqui o boneco volta a vestir o que está em idx
    aba(a) { conj = null; tela = ''; const c = a === 'pers' || a === 'esc'; $('#menu').classList.toggle('cat', c); cat.hidden = !c; if (a === 'pers') eu.vestir(PERSONAGENS[idx.pers].id); if (a === 'esc') eu.usar(ESCORREGADORES[idx.esc].id); saldo(); },
    // quanto a seta anda de verdade em idx. null: já foi resolvido aqui
    passo(n) { if (!eCat() || dentro) return n; if (conj) { const l = conj.ordem, i = l.indexOf(conj.c); escolhe(l[(i + n + l.length) % l.length]); vista(cartas.get(chaveC(conj.c))); return null; } const l = ordem(J.aba), i = l.indexOf(LI[J.aba][idx[J.aba]]); return LI[J.aba].indexOf(l[(i + n + l.length) % l.length]) - idx[J.aba]; },
    pinta() {
      x.dia().mostra(); saldo(); if (!eCat()) return; faixa = null; const novo = tela !== (conj ? 'conj' : J.aba); monta(); bc.setAttribute('aria-pressed', !!conj); bc.lastChild.data = conj ? t.todos : t.conj;
      if (conj) { const c = conj.c, f = falta(c), g = $('#go'), usa = B.pers === c.p && B.esc === c.e; $('#oq').textContent = c[L]; dica(); $('#desc').textContent = t.conjD(acha(c.p)[L], acha(c.e)[L]); par.disabled = true; par.replaceChildren(`${t.de(CONJUNTOS.filter(c => !falta(c).length).length, CONJUNTOS.length)} ${t.prontos.toLowerCase()}`); g.className = 'go'; g.disabled = usa; g.textContent = usa ? T.usando : f.length ? t.falta(acha(f[0])[L]) : t.usarC;
        for (const q of CONJUNTOS) { const b = cartas.get(chaveC(q)); b.classList.toggle('on', q === c); b.classList.toggle('cheio', !falta(q).length); b.setAttribute('aria-pressed', q === c); [q.p, q.e].forEach((id, i) => { const s = b.firstChild.children[i * 2]; s.className = tem(id) ? '' : 'no'; s.lastChild.replaceWith(etiqueta(acha(id))); }); } TRIO.forEach((id, i) => { const s = cartas.get('trio').firstChild.children[i]; s.className = tem(id) ? '' : 'no'; s.lastChild.replaceWith(etiqueta(acha(id))); }); if (novo) vista(cartas.get(chaveC(c)), 1); return; }
      const o = LI[J.aba][idx[J.aba]]; $('#desc').textContent = linhaDe(o); dica(); pintaPar(o); for (const [id, b] of cartas) { const on = id === o.id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.lastChild.replaceWith(etiqueta(acha(id))); } if (novo && !dentro && !salto) rola.scrollTop = 0; else vista(cartas.get(o.id), novo); salto = 0;
    },
    // botão grande na vista de conjuntos. true: já resolvido
    acao() { if (!eCat() || !conj) return false; const c = conj.c, f = falta(c); if (f.length) { irPar(f[0]); return true; } B.pers = c.p; B.esc = c.e; x.salva(); x.som().compra(); J.pop = 1.4; x.pinta(); return true; },
    // o boneco fica inteiro na faixa livre entre o alto da tela e o nome
    camera(ret, dt) {
      cam.userData.sx = cam.userData.sy = 0;
      const p = eCat() ? 1 : 0; des += (p - des) * (1 - Math.exp(-dt * 6)); if (des < .002 || !p && !faixa) return; if (p && !faixa) mede(); const { cx, cy, h } = faixa, t2 = 2 * Math.tan(cam.fov * Math.PI / 360), D = Math.max(6.4, 2.75 * innerHeight / (t2 * h)), u = t2 * D / innerHeight;
      cam.updateMatrixWorld(); alvo.set(0, 1.2, 0); cam.worldToLocal(alvo); alvo.z += D; cam.userData.sx = (.5 - cx / innerWidth) * des; cam.userData.sy = (.5 - cy / innerHeight) * des; // a lente desloca, a câmera olha de frente: nada entorta
      cam.translateX(alvo.x * des); cam.translateY(alvo.y * des); cam.translateZ(alvo.z * des); cam.updateMatrixWorld();
    },
  };
}
