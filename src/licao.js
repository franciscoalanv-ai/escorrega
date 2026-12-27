// Ensina jogando: a cada coisa nova o tempo quase para, um círculo do tamanho do objeto mostra onde olhar e uma frase curta diz o que fazer.
// Quando existe um gesto, a mão mostra o movimento e o tempo só volta quando a pessoa faz. Cada lição aparece uma vez.
const { min, max, abs } = Math;
// título, frase de apoio (só quando faz falta), gesto
const TX = {
  pt: {
    lados: [t => t ? 'Arraste para os lados' : 'Setas para os lados', '', 'lados'], moeda: ['Pegue as moedas', 'Elas compram personagens e bacias'], raspao: ['Passe colado', 'Raspar na faixa verde paga moeda'],
    pular: [t => t ? 'Deslize para cima' : 'Aperte espaço', 'Faixa azul: só dá para passar pulando', 'pular'], rampa: ['Suba na rampa', 'Os arcos dão velocidade e escudo'], corrimao: ['Suba no corrimão', 'Ele desliza sozinho, cheio de moeda'], cai: ['Fuja da sombra', 'Vai cair alguma coisa bem ali'],
    portal: ['Passe pelo arco', 'Do outro lado, o mundo é outro'], vida: ['Cada batida tira uma vida', 'São três. Lugar novo devolve uma'], ima: ['Ímã', 'As moedas vêm até você'], pena: ['Pena da temporada', 'Junte para ganhar prêmios'], brasa: ['Brasa da temporada', 'Junte para ganhar prêmios'],
    diamante: ['Diamante', 'Voa alto: pule para pegar'], carta: ['Carta da vó', 'Dá para ler depois, no Perfil'],
  },
  en: {
    lados: [t => t ? 'Drag side to side' : 'Arrows to steer', '', 'lados'], moeda: ['Take the coins', 'They buy characters and sleds'], raspao: ['Pass close', 'Brushing the green strip pays coins'],
    pular: [t => t ? 'Swipe up' : 'Press space', 'Blue strip: jumping is the only way', 'pular'], rampa: ['Take the ramp', 'The rings give speed and shield'], corrimao: ['Get on the rail', 'It slides by itself, full of coins'], cai: ['Leave the shadow', 'Something is about to land there'],
    portal: ['Go through the arch', 'It is another world on the other side'], vida: ['Each crash costs a life', 'You have three. A new place gives one back'], ima: ['Magnet', 'Coins come to you'], pena: ['Season feather', 'Collect them to win prizes'], brasa: ['Season ember', 'Collect them to win prizes'],
    diamante: ['Diamond', 'It flies high: jump to take it'], carta: ['Grandma’s letter', 'Read it later, in your Profile'],
  },
};
const CSS = `
#licao{position:fixed;left:0;right:0;top:calc(var(--topo) + 104px);z-index:4;display:grid;justify-items:center;gap:12px;padding:0 18px;text-align:center;pointer-events:none;opacity:0;visibility:hidden;transform:translateY(-14px) scale(.9);transition:opacity .16s,transform .3s cubic-bezier(.3,1.7,.5,1),visibility .16s}
#licao.v{opacity:1;visibility:visible;transform:none}#licao b{--o:4px;font-family:var(--tit);font-weight:400;font-size:clamp(33px,9.6vw,52px);line-height:1.02;color:#fff;text-wrap:balance;max-width:11em}
#licao p{margin:0;background:var(--az);color:#fff;border-radius:99px;padding:7px 18px 9px;font-size:18px;line-height:1.2;text-wrap:balance}#licao p:empty{display:none}
#mira{position:fixed;left:0;top:0;z-index:3;opacity:0;pointer-events:none;transition:opacity .16s}#mira.v{opacity:1}#mira i{position:absolute;inset:0;border-radius:50%;border:5px solid #ffd23a;box-shadow:0 0 0 3px var(--az),inset 0 0 0 3px var(--az);animation:mira .9s ease-in-out infinite}
#mira::after{content:'';position:absolute;left:50%;bottom:calc(100% + 12px);width:0;height:0;margin-left:-17px;border:17px solid transparent;border-bottom:0;border-top:21px solid #ffd23a;filter:drop-shadow(0 4px 0 var(--az)) drop-shadow(2px 0 0 var(--az)) drop-shadow(-2px 0 0 var(--az));animation:seta .6s ease-in-out infinite alternate}@keyframes mira{50%{scale:1.1}}@keyframes seta{to{transform:translateY(8px)}}
#gesto{position:fixed;left:50%;bottom:calc(var(--pe) + 15%);width:96px;height:96px;margin-left:-48px;z-index:4;opacity:0;pointer-events:none;transition:opacity .16s}#gesto.v{opacity:1}#gesto svg{width:100%;height:100%;overflow:visible;filter:drop-shadow(0 4px 0 rgba(26,24,54,.5))}#gesto.lados svg{animation:glados 1.5s ease-in-out infinite}#gesto.pular svg{animation:gpular 1.05s cubic-bezier(.3,.1,.3,1) infinite}@keyframes glados{0%,100%{transform:translateX(-74px)}50%{transform:translateX(74px)}}@keyframes gpular{0%{transform:translateY(46px);opacity:0}18%{opacity:1}70%{transform:translateY(-62px);opacity:1}100%{transform:translateY(-70px);opacity:0}}
#gesto kbd{display:none;font:400 24px/1 var(--tit);background:var(--t);color:var(--az);border:3px solid var(--az);border-radius:14px;box-shadow:0 5px 0 var(--az);padding:14px 20px 17px;white-space:nowrap}#gesto.tecla{width:max-content;height:auto;margin:0;transform:translateX(-50%);display:flex;gap:10px}#gesto.tecla svg{display:none}#gesto.tecla kbd{display:block;animation:mira .8s ease-in-out infinite}
body.aulando #dica,body.aulando #nome,body.aulando #ras{opacity:0!important}
@media(max-height:520px) and (min-aspect-ratio:11/10){#licao{top:calc(var(--topo) + 70px);gap:7px}#licao b{font-size:31px;max-width:none}#licao p{font-size:16px;padding:4px 14px 6px}#gesto{bottom:8%;width:70px;height:70px}}
`;
const MAO = '<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="#fff" stroke="#1a1836" stroke-width="4" stroke-linejoin="round" d="M25 33V11c0-6 9-6 9 0v15c0-5 8-5 8 0v3c0-5 8-4 8 0v3c1-4 7-3 7 1v11c0 11-6 17-17 17-10 0-14-4-18-12l-8-13c-3-5 4-9 7-5z"/></svg>';
// x: { J, L, guarda, toque, som(), proj(u, h, s), raio(p) }
export function criarLicao(x) {
  const t = TX[x.L], { J, guarda } = x, st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
  const c = document.createElement('div'), m = document.createElement('div'), g = document.createElement('div'); c.id = 'licao'; c.setAttribute('role', 'status'); m.id = 'mira'; g.id = 'gesto'; c.innerHTML = '<b></b><p></p>'; m.innerHTML = '<i></i>'; document.body.append(m, c, g);
  let vistas = new Set([].concat(guarda.le('licoes2', []))), at = null, k = 1, folga = 0;
  const fecha = () => { if (!at) return; at = null; folga = J.tut ? .5 : 2; c.classList.remove('v'); m.classList.remove('v'); g.className = ''; document.body.classList.remove('aulando'); };
  return {
    get ativa() { return !!at; }, get id() { return at?.id; }, get k() { return k; }, viu: id => vistas.has(id), get livre() { return !at && folga <= 0; }, fecha,
    zera() { fecha(); k = 1; folga = 0; }, esquece() { for (const i in t) vistas.delete(i); },
    ensina(id, p, txt) {
      const q = txt || t[id]; if (at || vistas.has(id) || !q) return false; vistas.add(id); guarda.poe('licoes2', [...vistas]); const ti = typeof q[0] === 'function' ? q[0](x.toque) : q[0]; at = { id, p, t: 0, espera: q[2], dur: q[2] ? 9 : min(4.6, 1.15 + (ti + q[1]).length * .032), u0: J.u };
      c.firstChild.textContent = ti; c.lastChild.textContent = q[1]; c.classList.add('v'); if (q[2]) { g.className = 'v ' + (x.toque ? q[2] : 'tecla'); g.innerHTML = MAO + (q[2] === 'lados' ? '<kbd>←</kbd><kbd>→</kbd>' : x.L === 'pt' ? '<kbd>espaço</kbd>' : '<kbd>space</kbd>'); } document.body.classList.add('aulando'); if (!x.som().toca('missao', .4)) x.som().poder(); return true;
    },
    // pulou enquanto lia. Responde se a lição ficou com o toque
    toque() { if (!at || at.t < .3) return !!at; if (at.id === 'pular') { fecha(); return false; } if (at.id !== 'lados') fecha(); return true; },
    passo(dt) {
      if (at) { at.t += dt; if (at.id === 'lados' && abs(J.u - at.u0) > 1.5 || at.t > at.dur) fecha(); }
      if (at) { const q = at.p && x.proj(at.p.u ?? 0, at.p.h ?? 1, at.p.s), r = q && min(110, max(30, x.raio(at.p))); m.classList.toggle('v', !!q); if (q) { m.style.width = m.style.height = r * 2 + 'px'; m.style.transform = `translate(${(q[0] - r).toFixed(1)}px,${(q[1] - r).toFixed(1)}px)`; } } else folga = max(0, folga - dt);
      const alvo = at ? at.id === 'lados' ? .35 : .04 : 1; k += (alvo - k) * (1 - Math.exp(-dt * (at ? 15 : 6)));
    },
  };
}
