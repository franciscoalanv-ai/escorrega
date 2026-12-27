// A primeira fase ensina o jogo: a cada coisa nova o tempo quase para, um círculo mostra onde olhar e um cartão diz o que é. Cada lição aparece uma vez na vida.
const { min, max, abs } = Math;
const TX = {
  pt: {
    lados: ['Para os lados', t => t ? 'Arraste o dedo e a bacia vai junto. Tente agora.' : 'Use as setas para os lados. Tente agora.'],
    moeda: ['Moedas', () => 'Compram personagens e bacias na loja. Pegue as que conseguir.'],
    raspao: ['Raspão', () => 'Passe pela faixa verde, coladinho, sem bater. Cada raspão paga moeda, e um atrás do outro paga mais.'],
    pular: ['Hora de pular', t => t ? 'A faixa azul com seta avisa: ali não tem desvio. Deslize para cima.' : 'A faixa azul com seta avisa: ali não tem desvio. Aperte espaço.'],
    rampa: ['Rampa', t => (t ? 'Passe por cima dela. No ar, deslize para cima' : 'Passe por cima dela. No ar, aperte espaço') + ' para dar cambalhota. Passar nos arcos dá 5 segundos de velocidade e escudo.'],
    corrimao: ['Corrimão', () => 'Suba nele e fique no meio. Desliza sozinho e está cheio de moeda.'],
    cai: ['Olhe a sombra', () => 'A mancha no chão avisa que vai cair alguma coisa bem ali. Saia de baixo.'],
    portal: ['Outro lugar', () => 'Passe pelo arco. O mundo inteiro muda em volta de você, e tudo fica mais rápido.'],
    vida: ['Você bateu', () => 'São três bacias, lá em cima à direita. Cada batida amassa uma. Chegar a um lugar novo conserta uma.'],
    ima: ['Ímã', () => 'Por alguns segundos, as moedas vêm até você.'],
    pena: ['Pena da temporada', () => 'Junte penas para ganhar os prêmios de Anjos e Demônios.'],
    brasa: ['Brasa da temporada', () => 'Junte brasas para ganhar os prêmios de Anjos e Demônios.'],
    diamante: ['Diamante', t => 'Raro, e voa alto. ' + (t ? 'Deslize para cima' : 'Aperte espaço') + ' na hora certa para pegar.'],
    carta: ['Carta da vó', () => 'Ela escondeu uma em cada fase. Dá para ler depois, no Perfil.'],
    toque: 'toque para seguir', tecla: 'espaço para seguir',
  },
  en: {
    lados: ['Side to side', t => t ? 'Drag your finger and the basin follows. Try it now.' : 'Use the left and right arrows. Try it now.'],
    moeda: ['Coins', () => 'They buy characters and sleds in the shop. Take all you can.'],
    raspao: ['Close shave', () => 'Slide over the green strip, right beside it, without crashing. Each one pays coins, and one after another pays more.'],
    pular: ['Time to jump', t => t ? 'The blue strip with an arrow means there is no way around. Swipe up.' : 'The blue strip with an arrow means there is no way around. Press space.'],
    rampa: ['Ramp', t => (t ? 'Ride over it. In the air, swipe up' : 'Ride over it. In the air, press space') + ' to flip. Going through the rings gives 5 seconds of speed and shield.'],
    corrimao: ['Rail', () => 'Get on it and stay in the middle. It slides by itself and is full of coins.'],
    cai: ['Watch the shadow', () => 'A dark spot on the ground means something is about to fall there. Move away.'],
    portal: ['Another place', () => 'Go through the arch. The whole world changes around you, and everything gets faster.'],
    vida: ['You crashed', () => 'You have three basins, top right. Each crash dents one. Reaching a new place mends one.'],
    ima: ['Magnet', () => 'For a few seconds, coins come to you.'],
    pena: ['Season feather', () => 'Collect feathers to win the Angels and Demons prizes.'],
    brasa: ['Season ember', () => 'Collect embers to win the Angels and Demons prizes.'],
    diamante: ['Diamond', t => 'Rare, and it flies high. ' + (t ? 'Swipe up' : 'Press space') + ' at the right moment to catch it.'],
    carta: ['Grandma’s letter', () => 'She hid one in every stage. Read them later, in your Profile.'],
    toque: 'tap to go on', tecla: 'space to go on',
  },
};
const CSS = `
#licao{position:fixed;left:50%;bottom:calc(var(--pe) + 26px);z-index:4;width:min(410px,calc(100% - 24px));transform:translate(-50%,24px) scale(.94);opacity:0;visibility:hidden;transition:opacity .2s,transform .32s cubic-bezier(.3,1.6,.5,1),visibility .2s;background:#fbf7ee;color:#1a1836;border:3.5px solid #1a1836;border-radius:24px;box-shadow:0 6px 0 #1a1836,0 18px 44px rgba(10,6,30,.45);padding:13px 18px 15px;text-align:left;pointer-events:none;overflow:hidden}
#licao.v{opacity:1;visibility:visible;transform:translate(-50%,0)}#licao b{display:block;font:400 25px/1.05 var(--tit);color:#d1311f}#licao p{margin:5px 0 0;font-size:18px;line-height:1.27;text-wrap:pretty}#licao small{display:block;margin-top:7px;font-size:14px;color:#6a6480}#licao i{position:absolute;left:0;bottom:0;height:6px;width:100%;background:#ffb51f;transform-origin:0 50%}
#mira{position:fixed;left:0;top:0;width:104px;height:104px;margin:-52px 0 0 -52px;border-radius:50%;border:6px solid #fff;box-shadow:0 0 0 4px #1a1836,inset 0 0 0 3px #1a1836;z-index:3;opacity:0;pointer-events:none;transition:opacity .18s}#mira.v{opacity:1;animation:mira 1s ease-in-out infinite}@keyframes mira{50%{scale:1.16}}
body.aulando #dica,body.aulando #nome{opacity:0!important}
@media(max-height:520px) and (min-aspect-ratio:11/10){#licao{left:auto;right:14px;bottom:14px;width:min(350px,46vw);transform:translateY(20px)}#licao.v{transform:none}#licao b{font-size:21px}#licao p{font-size:16px}}
`;
// x: { J, L, guarda, toque, som(), proj(u, h, s) }
export function criarLicao(x) {
  const t = TX[x.L], { J, guarda } = x, st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
  const c = document.createElement('div'), m = document.createElement('div'); c.id = 'licao'; c.setAttribute('role', 'status'); m.id = 'mira'; c.innerHTML = '<b></b><p></p><small></small><i></i>'; document.body.append(m, c);
  let vistas = new Set([].concat(guarda.le('licoes', []))), at = null, k = 1, folga = 0;
  const fecha = () => { if (!at) return; at = null; folga = 2; c.classList.remove('v'); m.classList.remove('v'); document.body.classList.remove('aulando'); };
  const o = {
    get ativa() { return !!at; }, get id() { return at?.id; }, get k() { return k; }, viu: id => vistas.has(id), get livre() { return !at && folga <= 0; }, fecha,
    zera() { fecha(); k = 1; folga = 0; },
    // espera: a lição só termina quando a pessoa faz o gesto (ou depois de um tempo longo)
    ensina(id, p, espera, txt) { const q = txt ? [txt[0], () => txt[1]] : t[id]; if (at || vistas.has(id) || !q) return false; vistas.add(id); guarda.poe('licoes', [...vistas]); const tx = q[1](x.toque); at = { id, p, t: 0, espera, dur: espera ? 9 : min(7, 1.6 + tx.length * .043), u0: J.u }; c.querySelector('b').textContent = q[0]; c.querySelector('p').textContent = tx; c.querySelector('small').textContent = espera ? '' : x.toque ? t.toque : t.tecla; c.classList.add('v'); document.body.classList.add('aulando'); if (!x.som().toca('missao', .45)) x.som().poder(); return true; },
    // um toque ou um gesto. Responde se a lição ficou com ele
    toque(pulou) { if (!at || at.t < .35) return false; if (at.id === 'pular') { if (pulou) { fecha(); return false; } return true; } if (at.id === 'lados') return true; fecha(); return true; },
    passo(dt) {
      if (at) { at.t += dt; if (at.id === 'lados' && abs(J.u - at.u0) > 1.6) fecha(); else if (at.t > at.dur) fecha(); }
      if (at) { c.lastChild.style.transform = `scaleX(${max(0, 1 - at.t / at.dur).toFixed(3)})`; const q = at.p && x.proj(at.p.u ?? 0, at.p.h ?? 1, at.p.s); m.classList.toggle('v', !!q); if (q) m.style.transform = `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px)`; } else folga = max(0, folga - dt);
      const alvo = at ? at.id === 'lados' ? .32 : .045 : 1; k += (alvo - k) * (1 - Math.exp(-dt * (at ? 13 : 5)));
    },
  };
  return o;
}
