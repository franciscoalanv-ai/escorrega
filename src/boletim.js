// Boletim da descida: em quê a pessoa bateu, onde, a que velocidade e o parecer. É a folha que se manda para os amigos.
// Tudo sai do que aconteceu de verdade na descida. As frases são sorteadas pela descida: abrir de novo mostra a mesma.
import { COISAS } from './coisas.js';
const TX = {
  pt: {
    t: 'Boletim da descida', tV: 'Certidão de chegada', org: 'CARTÓRIO DA BACIA', n: 'Nº', env: 'ENVOLVIDO', loc: 'LOCAL', vel: 'VELOCIDADE', mot: 'MOTIVO', tes: 'TESTEMUNHA', par: 'PARECER', bat: 'BATIDAS', kmh: v => `${v} km/h`, em: 'em', met: m => `, depois de ${m} m`,
    bateu: c => `bateu em ${c}`, buraco: 'caiu no buraco', parou: 'parou no meio do caminho', chegou: 'chegou', bode: 'Bode Ioiô, vereador em 1922', bate: q => q.length ? q.join(', ') : 'nenhuma',
    test: ['nenhuma, graças a Deus', 'uma senhora que não quis se identificar', 'o povo da parada de ônibus', 'a vó, da janela', 'um rapaz que só fez rir', 'todo mundo'],
    selo: ['LASCOU-SE', 'VALHA', 'ARRIÉGUA', 'CULPA DA BACIA'], seloV: ['TÁ VIVO', 'CONFERE', 'PASSOU LISO'],
    cedo: ['Nem esquentou a bacia.', 'A viagem foi curta, mas foi vergonhosa.', 'Desceu e já foi caindo.'], quase: ['Faltava um tiquinho assim.', 'A chegada já estava com a mão estendida.', 'Viu a chegada de longe. De longe ficou.'],
    buracoP: ['Tinha um buraco desse tamanho. Passou por dentro.', 'O pulo existia. Não foi usado.'], rapido: ['Vinha com a gota serena. O freio dessa bacia é a cara.', 'Correu tanto que chegou antes do juízo.'],
    noite: ['Era pra estar dormindo.', 'A essa hora, até a bacia estava com sono.'], repete: c => [`Bateu em ${c} mais de uma vez. Já é namoro.`, `De novo ${c}. Isso não é acidente, é costume.`],
    parado: c => [`Era ${c}. Estava parado, quieto, no canto dele.`, `Dava pra ver ${c} de longe. Mesmo assim.`, 'Olhou para o lado certo e foi para o errado.'], vinha: c => [`Vinha ${c} na direção dele. Nenhum dos dois desviou.`, `Perdeu a discussão com ${c}.`],
    limpo: ['Nem um arranhão. Suspeito.', 'Desceu tudo sem encostar em nada. A família não acreditou.'], quebrado: ['Chegou todo arrebentado. Mas chegou.', 'A bacia não passa na vistoria.'], bodeP: ['O bode viu tudo e não quis comentar.', 'Segundo o bode, já viu pior na Câmara.'],
    msg: (p, l) => `Meu boletim no Escorrega: ${p} Confere o teu.`, btn: 'Ver o boletim', visto: 'Era o Bode Ioiô?',
  },
  en: {
    t: 'Slide report', tV: 'Certificate of arrival', org: 'BUREAU OF BASINS', n: 'No.', env: 'INVOLVED', loc: 'PLACE', vel: 'SPEED', mot: 'CAUSE', tes: 'WITNESS', par: 'FINDINGS', bat: 'HITS', kmh: v => `${v} km/h`, em: 'in', met: m => `, after ${m} m`,
    bateu: c => `hit ${c}`, buraco: 'fell in the gap', parou: 'stopped halfway', chegou: 'made it', bode: 'Ioiô, a goat, councilman in 1922', bate: q => q.length ? q.join(', ') : 'none',
    test: ['none, thank God', 'a lady who gave no name', 'everyone at the bus stop', 'grandma, from the window', 'a guy who just laughed', 'everybody'],
    selo: ['OOF', 'NOT GUILTY', 'BLAME THE BASIN', 'CASE CLOSED'], seloV: ['STILL ALIVE', 'APPROVED', 'CLEARED'],
    cedo: ['The basin was not even warm.', 'A short trip, but an embarrassing one.', 'Started sliding, started falling.'], quase: ['It was this close.', 'The finish line was already waving.', 'Saw the finish from afar. Stayed afar.'],
    buracoP: ['There was a gap this wide. Went inside it.', 'The jump existed. It was not used.'], rapido: ['Way too fast. The brake on this basin is your face.', 'Went so fast that good sense is still on its way.'],
    noite: ['Should have been asleep.', 'At this hour even the basin was sleepy.'], repete: c => [`Hit ${c} more than once. It is a relationship now.`, `Again, ${c}. Not an accident. A habit.`],
    parado: c => [`It was ${c}. Standing still. Minding its business.`, `You could see ${c} from far away. And yet.`, 'Looked the right way, went the wrong way.'], vinha: c => [`Here came ${c}. Neither of them moved.`, `Lost an argument with ${c}.`],
    limpo: ['Not a scratch. Suspicious.', 'Touched nothing all the way down. The family did not believe it.'], quebrado: ['Arrived in pieces. But arrived.', 'This basin would not pass inspection.'], bodeP: ['The goat saw everything and declined to comment.', 'According to the goat, city hall was worse.'],
    msg: (p, l) => `My Escorrega report: ${p} Get yours.`, btn: 'See the report', visto: 'Was that a goat?',
  },
};
// d: { venceu, buraco, golpes: [{ n, t }], pct, metros, kmh, lugar, quem, bode, semente, num, dia, hora }
export function parecer(d, L) {
  const t = TX[L], r = (l, k = 0) => l[(d.semente + k * 7) % l.length], u = d.golpes[d.golpes.length - 1], c = u && COISAS[u.n]?.[L === 'pt' ? 0 : 1], vezes = u ? d.golpes.filter(g => g.n === u.n).length : 0, o = [];
  if (d.venceu) o.push(d.golpes.length ? t.quebrado : t.limpo);
  else { if (d.buraco) o.push(t.buracoP); else if (c && vezes > 1) o.push(t.repete(c), t.repete(c)); else if (c) o.push(['vem', 'anda', 'zig', 'caca', 'cai', 'lanca'].includes(u.t) ? t.vinha(c) : t.parado(c)); if (d.pct < 12) o.push(t.cedo); if (d.pct > 85) o.push(t.quase, t.quase); if (d.kmh > 175) o.push(t.rapido); if (d.hora < 5) o.push(t.noite); }
  if (d.bode) o.push(t.bodeP); return r(o.length ? r(o, 1) : t.cedo);
}
export const textoB = L => TX[L];
export function boletim(foto, logo, d, L) {
  const t = TX[L], W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), TT = "'Paytone One','Arial Black',sans-serif", TM = "'Courier New',Courier,monospace", az = '#1f2a5c', r = (l, k) => l[(d.semente + k * 5) % l.length]; x.imageSmoothingQuality = 'high'; x.textBaseline = 'alphabetic';
  // papel almaço: amarelado, com dobra e pauta
  let g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#fbf3dc'); g.addColorStop(1, '#efdfb8'); x.fillStyle = g; x.fillRect(0, 0, W, H); let z = d.semente; const al = () => (z = (z * 1103515245 + 12345) % 2147483648) / 2147483648; for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(120,86,40,${al() * .07})`; x.fillRect(al() * W, al() * H, 1 + al() * 3, 1 + al() * 3); }
  g = x.createLinearGradient(0, 668, 0, 684); g.addColorStop(0, 'rgba(90,60,20,0)'); g.addColorStop(.5, 'rgba(90,60,20,.14)'); g.addColorStop(1, 'rgba(255,255,255,.3)'); x.fillStyle = g; x.fillRect(0, 668, W, 16);
  x.strokeStyle = az; x.lineWidth = 5; x.strokeRect(34, 34, W - 68, H - 68); x.lineWidth = 1.5; x.strokeRect(46, 46, W - 92, H - 92);
  // cabeçalho
  if (logo) x.drawImage(logo, 76, 70, 330, 330 * logo.naturalHeight / logo.naturalWidth); x.fillStyle = az; x.textAlign = 'right'; x.font = `700 28px ${TM}`; x.fillText(t.org, W - 78, 104); x.font = `700 26px ${TM}`; x.fillText(`${t.n} ${String(d.num).padStart(4, '0')}/${d.dia.slice(0, 4)}`, W - 78, 140); x.fillText(L === 'pt' ? d.dia.split('-').reverse().join('/') : d.dia, W - 78, 174);
  x.textAlign = 'center'; let k = 82; do { x.font = `${k}px ${TT}`; k -= 3; } while (x.measureText(d.venceu ? t.tV : t.t).width > W - 170); x.fillText(d.venceu ? t.tV : t.t, W / 2, 302); x.fillRect(78, 330, W - 156, 3);
  // foto presa com clipe, um pouco torta
  x.save(); x.translate(300, 580); x.rotate(-.045); x.shadowColor = 'rgba(50,34,10,.45)'; x.shadowBlur = 22; x.shadowOffsetY = 10; x.fillStyle = '#fffdf6'; x.fillRect(-200, -222, 400, 460); x.shadowColor = 'transparent'; x.drawImage(foto, 0, 72, 720, 756, -180, -202, 360, 378); x.fillStyle = az; let q1 = 25; do { x.font = `700 ${q1}px ${TM}`; q1--; } while (x.measureText(d.lugar).width > 366 && q1 > 11); x.fillText(d.lugar, 0, 213); x.restore();
  x.strokeStyle = '#7d838f'; x.lineWidth = 7; x.lineJoin = 'round'; x.beginPath(); x.roundRect(264, 322, 34, 96, 17); x.stroke(); x.beginPath(); x.roundRect(272, 340, 18, 62, 9); x.stroke();
  // campos
  x.textAlign = 'left'; const quebra = (s, w) => { const o = []; let a = ''; for (const p of s.split(' ')) { if (a && x.measureText(a + ' ' + p).width > w) { o.push(a); a = p; } else a = a ? a + ' ' + p : p; } return [...o, a]; };
  let y = 392; const campo = (n, v, X, w, mx = 3) => { x.fillStyle = 'rgba(31,42,92,.72)'; x.font = `700 21px ${TM}`; x.fillText(n, X, y); x.fillStyle = '#17120f'; x.font = `700 32px ${TM}`; const l = quebra(v, w).slice(0, mx); l.forEach((s, i) => x.fillText(s, X, y + 34 + i * 35)); y += 34 + l.length * 35 + 17; x.fillStyle = 'rgba(31,42,92,.28)'; x.fillRect(X, y - 36, w, 1.5); y += 4; };
  const u = d.golpes[d.golpes.length - 1], co = u && COISAS[u.n]?.[L === 'pt' ? 0 : 1], ate = d.metros ? t.met(d.metros.toLocaleString(L === 'pt' ? 'pt-BR' : 'en')) : '';
  campo(t.env, d.quem, 560, 446, 1); campo(t.loc, d.lugar, 560, 446, 2); campo(t.vel, t.kmh(d.kmh), 560, 446, 1); campo(t.tes, d.bode ? t.bode : r(t.test, 2), 560, 446, 2);
  y = Math.max(y, 872); campo(t.mot, d.venceu ? `${t.chegou}, ${t.bat.toLowerCase()}: ${d.golpes.length || t.bate([])}` : (d.buraco ? t.buraco : co ? t.bateu(co) : t.parou) + ate, 84, W - 168, 2);
  x.fillStyle = 'rgba(31,42,92,.72)'; x.font = `700 21px ${TM}`; x.fillText(t.par, 84, y); x.fillStyle = az; let f = 74, l; do { x.font = `${f}px ${TT}`; l = quebra(parecer(d, L), W - 176); f -= 3; } while (l.length > 3 && f > 30); l.forEach((s, i) => x.fillText(s, 84, y + 74 + i * (f + 12)));
  // carimbo por cima de tudo
  const se = r(d.venceu ? t.seloV : t.selo, 3), cor = d.venceu ? '#1d7a3c' : '#c22a22'; x.save(); x.translate(752, 1204); x.rotate(-.11); x.globalAlpha = .80; x.globalCompositeOperation = 'multiply'; x.strokeStyle = x.fillStyle = cor; let q = 84; do { x.font = `${q}px ${TT}`; q -= 2; } while (x.measureText(se).width > 430); const w = x.measureText(se).width + 56; x.lineWidth = 8; x.beginPath(); x.roundRect(-w / 2, -q * .8, w, q * 1.6, 16); x.stroke(); x.lineWidth = 2.5; x.beginPath(); x.roundRect(-w / 2 + 12, -q * .8 + 12, w - 24, q * 1.6 - 24, 9); x.stroke(); x.textAlign = 'center'; x.fillText(se, 0, q * .36); x.restore();
  x.textAlign = 'left'; x.fillStyle = az; x.font = `700 34px ${TM}`; x.fillText('escorrega.app', 84, H - 78); return c;
}
