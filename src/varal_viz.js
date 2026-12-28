// Varal da Vó: os vizinhos. Gente da praia que a vó convence a ajudar: ficam no mar e jogam a bacia para a frente.
export const VIZ = [
  { k: 'jegue', im: 'v_jegue', w: 6.6, h: 7.1, base: 40, som: 'jegue' },
  { k: 'som', im: 'v_som', w: 8.6, h: 9.2, base: 140, som: 'caixasom' },
  { k: 'colchao', im: 'v_colchao', w: 8, h: 7.9, base: 260, som: 'batida_macia' },
  { k: 'coco', im: 'v_coco', w: 8.6, h: 8.4, base: 420, som: 'golpe_coco' },
  { k: 'rede', im: 'v_rede', w: 8.2, h: 8.1, base: 640, som: 'rel_corda' },
  { k: 'pipa', im: 'v_pipa', w: 7, h: 8.7, base: 900, som: 'vento_velocidade' },
];
export const custoV = (i, n) => Math.round(VIZ[i].base * [1, 2.4, 4.6][n] / 5) * 5;
export const TV = {
  pt: {
    eq: 'Equipamento', vz: 'Vizinhos', no: ['Jegue', 'Paredão', 'Colchão', 'Coqueiro', 'Tarrafa', 'Pipa'], faz: ['Dá um coice', 'Empurra no grave', 'Pula mais alto', 'Tiro de coco', 'Te joga de novo', 'Leva planando'],
    diz: [['Ihhh-óó!', 'Coice de respeito!'], ['Segura o grave!', 'Aumenta o som!'], ['Pula, meu filho!', 'Boiiing!'], ['Olha o coco!', 'Coco gelado, coco voador!'], ['Peguei! E lá vai de novo!', 'Esse peixe é grande!'], ['Segura na rabiola!', 'Dá linha! Dá linha!']],
    vez: n => n > 1 ? `${n} por voo` : '1 por voo', chama: 'Chamar', em: 'Abre em:', novoV: 'Vizinho novo', feira: 'Feira hoje: em dobro', fj: n => n > 1 ? `Feira em ${n} voos` : 'Feira no próximo voo', cometa: 'Cometa!', emb: 'Embalo',
    voo: 'Voo', ar: 'No ar', ach: 'Conchas', viz: 'Vizinhos', mis: 'Missão', dob: 'Feira', tot: 'Total', seg: 'Continuar', tri: 'Triplicar', chamou: n => `${n} vai te esperar no mar`,
    vo: {
      ini: ['Vai buscar minhas roupas, meu filho.', 'O vento é ligeiro, mas você é teimoso.'],
      ruim: ['Já vi pedra ir mais longe.', 'Isso foi voo ou foi mergulho?', 'Meu chinelo vai mais longe que isso.', 'Nem molhou direito.'],
      medio: ['Tá melhorando. Come antes de ir de novo.', 'Quase vi você sumir. Quase.', 'Seu avô ia mais longe. E sem bacia.', 'Bonito, viu. Agora traz a roupa.', 'Volta que o café tá passando.'],
      quase: ['Ô, meu Deus, foi por um fio!', 'Tava ali! Eu vi daqui!', 'Mais um tiquinho e pegava.'],
      rec: ['Esse aí puxou a mim.', 'Olha só, criou asa!', 'Vou contar pra rua toda.'],
      feira: ['Hoje tem feira. Volta com a bacia cheia.', 'Dia de feira! Capricha.'],
      pobre: ['Bacia vazia não enche barriga.'],
    },
  },
  en: {
    eq: 'Gear', vz: 'Neighbors', no: ['Donkey', 'Speakers', 'Floatie', 'Coconuts', 'Net', 'Kite'], faz: ['One big kick', 'Bass push', 'Bounce higher', 'Coconut shot', 'Throws you again', 'Long glide'],
    diz: [['Hee-haw!', 'What a kick!'], ['Feel that bass!', 'Turn it up!'], ['Jump, honey!', 'Boiiing!'], ['Coconut away!', 'Cold coconut, flying coconut!'], ['Got you! Off you go!', 'That’s a big fish!'], ['Hold on to the tail!', 'More string!']],
    vez: n => n > 1 ? `${n} per flight` : '1 per flight', chama: 'Call', em: 'Opens at:', novoV: 'New neighbor', feira: 'Market day: double', fj: n => n > 1 ? `Market in ${n} flights` : 'Market next flight', cometa: 'Comet!', emb: 'Momentum',
    voo: 'Flight', ar: 'Air time', ach: 'Shells', viz: 'Neighbors', mis: 'Mission', dob: 'Market', tot: 'Total', seg: 'Continue', tri: 'Triple it', chamou: n => `${n} will wait for you at sea`,
    vo: {
      ini: ['Go get my laundry, dear.', 'The wind is quick, but you are stubborn.'],
      ruim: ['I have seen rocks go farther.', 'Was that a flight or a dive?', 'My slipper flies farther than that.', 'You barely got wet.'],
      medio: ['Getting better. Eat before you go again.', 'You almost disappeared. Almost.', 'Grandpa went farther. Without a basin.', 'Pretty. Now bring the laundry.', 'Come back, coffee is ready.'],
      quase: ['Oh dear, that was so close!', 'It was right there! I saw it!', 'Just a tiny bit more.'],
      rec: ['That one takes after me.', 'Look at that, you grew wings!', 'I am telling the whole street.'],
      feira: ['Market day. Come back with a full basin.', 'It is market day! Do your best.'],
      pobre: ['An empty basin feeds no one.'],
    },
  },
};
// põe os vizinhos contratados na trilha: cada um aparece tantas vezes quanto o nível, dentro do que o jogador costuma alcançar
export function espalha(base, viz, L, rec) {
  const lista = VIZ.flatMap((v, i) => Array.from({ length: viz[i] }, () => i)); if (!lista.length) return base;
  for (let i = lista.length; i--;) { const j = Math.random() * (i + 1) | 0; [lista[i], lista[j]] = [lista[j], lista[i]]; }
  const ate = Math.min(L - 40, Math.max(300, rec * 1.12)), passo = (ate - 95) / lista.length, novos = lista.map((i, j) => { const s = 95 + passo * (j + .15 + Math.random() * .6), perto = base.filter(q => /concha|rampa|anel|baleia/.test(q.k) && Math.abs(q.s - s) < 22), x = perto.length ? perto.reduce((a, q) => a + q.x, 0) / perto.length : 0; return { k: 'viz', v: i, s, x: Math.max(-15, Math.min(15, x)), y: VIZ[i].h / 2 - .55 }; });
  return [...base.filter(q => !/pedra|ilha|rampa|baleia/.test(q.k) || !novos.some(v => Math.abs(v.s - q.s) < 20 + (q.r || 0) && Math.abs(v.x - q.x) < 9 + (q.r || 0))), ...novos].sort((a, b) => a.s - b.s);
}
export const CSSV = `
#varal .abv{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(var(--alt,170px) - 1px);width:min(544px,calc(100% - 16px));display:grid;grid-template-columns:1fr 1fr;gap:7px;pointer-events:none}#varal .abv button{pointer-events:auto;position:relative;min-height:44px;padding:0;border:0;background:none;color:#fff}#varal .abv span{display:block;border-radius:13px;border:3px solid var(--az);background:#2a2060;font:400 17px/1 var(--tit);padding:7px 4px 9px;box-shadow:0 3px 0 var(--az);opacity:.86}#varal .abv .on span{background:linear-gradient(#ffd873,#ff9a2e);color:var(--az);box-shadow:inset 0 2px 0 #fff3c0,0 3px 0 var(--az);opacity:1}#varal .abv i{position:absolute;right:-2px;top:-3px;width:19px;height:19px;border-radius:50%;background:#e8321f;border:3px solid var(--az)}
#varal .ups.vz{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:minmax(98px,1fr);overflow-x:auto;overflow-y:hidden;touch-action:pan-x;pointer-events:auto;scrollbar-width:none;scroll-snap-type:x proximity;padding-top:3px;overscroll-behavior:contain}#varal .ups.vz::-webkit-scrollbar{display:none}#varal .ups.vz button{scroll-snap-align:center;touch-action:pan-x}#varal .ups.vz .ar{background:radial-gradient(circle at 50% 30%,#bff0ff,#2f9fd0 75%);height:56px}#varal .ups.vz .ar img{width:100%;height:100%;aspect-ratio:auto;object-fit:contain;object-position:50% 100%}#varal .ups.vz u{height:8px;grid-template-columns:repeat(3,1fr)}#varal .ups.vz small{font:600 12.5px/1.1 Signika,sans-serif;color:#e6dcff;white-space:nowrap}#varal .ups.vz button{grid-template-rows:auto auto auto auto 1fr;gap:3px}#varal .ups.vz .fe .ar img{filter:brightness(0) opacity(.55)}#varal .ups.vz .fe em{background:none;border-color:transparent;box-shadow:none;font:600 12.5px/1.05 Signika,sans-serif;color:#ffd873;text-shadow:none;padding:2px 0}
#varal .fala{position:absolute;left:0;top:0;width:max-content;max-width:min(214px,56vw);background:#fff;color:var(--az);border:3px solid var(--az);border-radius:19px;padding:7px 13px 9px;font-size:16px;line-height:1.15;text-align:center;text-wrap:balance;pointer-events:none;opacity:0;transform-origin:0 80%;transition:opacity .2s;box-shadow:0 3px 0 rgba(26,24,54,.35)}#varal .fala::before,#varal .fala::after{content:'';position:absolute;left:-13px;bottom:11px;border:8px solid transparent;border-right:13px solid var(--az);border-left:0}#varal .fala::after{left:-8px;border-right-color:#fff}#varal.casa .fala.on{opacity:1}
#varal .fe_{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(var(--alt) + 116px);white-space:nowrap;display:flex;align-items:center;gap:6px;background:#fff0c4;color:var(--az);border:3px solid var(--az);border-radius:99px;padding:2px 12px 4px 5px;font:600 14px/1.1 Signika,sans-serif}#varal .fe_ img{width:25px;height:24px;object-fit:contain}#varal .fe_.ho{background:linear-gradient(#ffe07a,#ff9f1f);font:400 16px/1.1 var(--tit)}
#varal .emb{position:absolute;left:14px;bottom:calc(var(--pe) + 100px);width:104px;height:20px;border-radius:99px;border:3px solid var(--az);background:#241a52;box-shadow:0 2px 0 var(--az)}#varal .emb i{position:absolute;inset:0;border-radius:99px;background:linear-gradient(90deg,#ffd34a,#ff5a1f);transform-origin:0 50%;transform:scaleX(0)}#varal .emb img{position:absolute;left:-11px;top:50%;width:36px;height:38px;object-fit:contain;transform:translateY(-54%)}#varal .emb.q img{animation:vemb .4s ease-in-out infinite}@keyframes vemb{50%{transform:translateY(-54%) scale(1.22)}}#varal.com .voo_::before{content:'';position:absolute;inset:0;background:radial-gradient(ellipse at 50% 55%,transparent 52%,rgba(255,110,20,.62));animation:vcom .5s ease-in-out infinite}@keyframes vcom{50%{opacity:.6}}
#varal .fim{position:absolute;left:50%;top:50%;width:min(340px,calc(100% - 32px));transform:translate(-50%,-50%) scale(.8);background:var(--t,#fff6df);color:var(--az);border:4px solid var(--az);border-radius:26px;box-shadow:0 7px 0 var(--az),0 0 0 200vmax rgba(26,18,54,.42);padding:16px 16px 16px;text-align:center;opacity:0;visibility:hidden;transition:opacity .16s,transform .22s cubic-bezier(.2,1.5,.4,1),visibility .16s;z-index:4}#varal .fim.on{opacity:1;visibility:visible;transform:translate(-50%,-50%)}#varal .fim h2{font:400 46px/1 var(--tit);font-variant-numeric:lining-nums tabular-nums}#varal .fim h2 small{font-size:.5em;margin-left:.12em}#varal .fim .nov{display:inline-block;background:#e8321f;color:#fff;border-radius:99px;font:400 16px/1 var(--tit);padding:4px 13px 6px;margin-bottom:5px}#varal .fim p{font-size:16px;line-height:1.2;margin:4px 0 0}#varal .fim dl{display:grid;grid-template-columns:1fr auto;gap:5px 12px;margin:12px 6px 10px;font-size:17.5px;line-height:1.1;text-align:left}#varal .fim dd{margin:0;text-align:right;font-weight:600;font-variant-numeric:lining-nums tabular-nums}#varal .fim .x2{color:#b8480f;font-weight:600}#varal .fim .tt{display:flex;align-items:center;justify-content:center;gap:8px;background:linear-gradient(#3a2c78,#241a52);color:#fff;border-radius:17px;padding:8px 10px 10px;font:400 34px/1 var(--tit);font-variant-numeric:lining-nums tabular-nums}#varal .fim .tt img{width:42px;height:38px;object-fit:contain}#varal .fim .go{width:100%;min-height:54px;font-size:22px;margin:12px 0 0}
#varal .regua .m{display:flex;align-items:center;gap:4px;padding:1px 7px 1px 1px!important}#varal .regua .m img{width:32px;height:32px;object-fit:cover;border-radius:8px;background:#bfe8ff}
@media(max-height:700px) and (max-aspect-ratio:11/10){#varal .ups.vz .ar{height:46px}#varal .fala{font-size:14px;max-width:46vw;padding:5px 10px 6px}#varal .fe_{bottom:calc(var(--alt) + 98px);font-size:13px}}
@media(max-height:620px) and (max-aspect-ratio:11/10){#varal .fala,#varal .fe_:not(.ho){display:none}#varal .fe_.ho{font-size:12.5px;padding:0 9px 2px 4px}#varal .mis .ob{font-size:16px}#varal .mis .li{font-size:13px}#varal .placa{aspect-ratio:4.2}#varal .placa h2{font-size:18px}#varal .bau,#varal .bau img{width:52px}#varal .bau span{font-size:13px;padding:1px 9px 3px}#varal .joga{font-size:25px}#varal .pods .gav{width:56px;height:52px}#varal .pods .gav b{font-size:11.5px}}
@media(min-height:521px) and (max-height:820px) and (min-aspect-ratio:11/10){#varal .ups.vz .ar{height:52px}}
@media(max-height:520px) and (min-aspect-ratio:11/10){#varal .abv{left:auto;right:8px;transform:none;top:calc(var(--topo) + 58px);bottom:auto;width:310px}#varal .abv button{min-height:38px}#varal .abv span{font-size:15px;padding:5px 4px 7px}#varal .ups{top:calc(var(--topo) + 102px)!important}#varal .ups.vz{grid-auto-columns:98px;height:max-content}#varal .ups.vz .ar{height:58px}#varal .fala{font-size:14px;max-width:180px;padding:5px 10px 6px}#varal .fe_{left:80px;transform:none;bottom:calc(var(--pe) + 62px);font-size:13px}#varal .emb{bottom:calc(var(--pe) + 90px)}#varal .fim{padding:9px 14px 11px;width:min(430px,60%)}#varal .fim h2{font-size:32px}#varal .fim dl{grid-template-columns:1fr auto 1fr auto;font-size:15px;margin:6px 2px 7px;gap:3px 10px}#varal .fim .tt{font-size:25px;padding:4px}#varal .fim .tt img{height:28px}#varal .fim .go{min-height:44px;margin-top:7px;font-size:19px}}
@media(min-width:900px) and (min-height:521px){#varal .ups.vz{width:min(690px,100%)}}
@media(prefers-reduced-motion:reduce){#varal .emb img,#varal.com .voo_::before{animation:none!important}}
`;
