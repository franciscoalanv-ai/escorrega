// Em toda troca de lugar a pista acaba e é preciso pular na faixa. Quem cai do outro lado bate no chão, e o lugar novo nasce dali.
// 'vao': pula. 'passaro': alguém carrega.
// jeito: o que torna cada fase difícil do seu modo. passo: folga entre obstáculos. muro: chance de ter que pular. vem: quem vem de frente. anda: quem atravessa.
import { FASES_D } from './fases_d.js';
import { FASES_E } from './fases_e.js';
import { FASES_F } from './fases_f.js';
import { FASES_G } from './fases_g.js';
import { FASES_H } from './fases_h.js';
import { FASES_I } from './fases_i.js';
import { FASES_J } from './fases_j.js';
import { FASES_K } from './fases_k.js';
import { FASE_FIM } from './ceus.js';
export const FASES = [
  { id: 'fortaleza', pt: 'Fortaleza', en: 'Fortaleza', fpt: 'A bacia da vó escapou no calçadão.', fen: 'Grandma’s basin got loose on the seafront.', mundos: ['beiramar', 'jangadas', 'voo_orla', 'avenida', 'shopping', 'varjota'], pass: ['vao', 'vao', 'vao', 'vao'], jeito: { passo: 1.14, muro: .10, vem: .5, anda: .4 }, ept: 'A avenida acabou no mato. A bacia não parou.', een: 'The avenue ended in the woods. The basin didn’t stop.' },
  { id: 'terra', pt: 'Planeta Terra', en: 'Planet Earth', fpt: 'Aqui o que mais se faz é pular.', fen: 'Here you mostly have to jump.', mundos: ['floresta', 'caverna', 'neve', 'nuvens', 'deserto', 'estrada'], pass: ['vao', 'vao', 'vao', 'passaro', 'passaro'], jeito: { passo: 1.06, muro: .38, vem: .8, anda: .5 }, ept: 'A neve derreteu e virou praia.', een: 'The snow melted into a beach.' },
  { id: 'mar', pt: 'Fundo do mar', en: 'Bottom of the sea', fpt: 'Tudo nada na sua frente.', fen: 'Everything swims across your way.', mundos: ['praia', 'mar', 'voo_raia', 'naufragio', 'abismo', 'baleia'], pass: ['vao', 'vao', 'vao', 'vao'], jeito: { passo: 1.14, muro: 0, vem: .6, anda: .85 }, ept: 'A baleia espirrou. Você caiu na vaga do mercado.', een: 'The whale sneezed. You landed in the supermarket car park.' },
  { id: 'mercado', pt: 'Compras do mês', en: 'Grocery run', fpt: 'Corredor apertado e carrinho solto.', fen: 'Tight aisles and runaway carts.', mundos: ['estacionamento', 'supermercado', 'hortifruti', 'congelados', 'esteira'], pass: ['vao', 'vao', 'vao', 'vao'], jeito: { passo: 1.07, muro: .24, vem: 1, anda: .8, mais: 1 }, ept: 'Alguém passou o caixa e engoliu a compra. Com você dentro.', een: 'Someone paid and swallowed the groceries. You included.' },
  { id: 'corpo', pt: 'Corpo humano', en: 'Human body', fpt: 'Por dentro, a pista dá a volta.', fen: 'Inside, the track wraps around you.', mundos: ['cabelo', 'pele', 'garganta', 'estomago', 'bacteria', 'arteria'], pass: ['vao', 'vao', 'vao', 'vao', 'vao'], jeito: { passo: 1.32, muro: .14, vem: .8, anda: .6 }, ept: 'O coração batia no ritmo de uma banda.', een: 'The heart was beating along with a band.' },
  { id: 'banda', pt: 'A banda', en: 'The band', fpt: 'Tudo pula no tempo da música.', fen: 'Everything jumps to the beat.', mundos: ['piano', 'violao', 'bateria', 'vinil', 'caixasom'], pass: ['vao', 'vao', 'vao', 'vao'], jeito: { passo: 1.15, muro: .28, vem: .8, anda: .8 }, ept: 'A banda foi tocar no parque. A bacia foi junto.', een: 'The band went to play at the park. The basin tagged along.' },
  { id: 'avesso', pt: 'Avesso', en: 'Inside out', fpt: 'Pelo teto. Esquerda vira direita.', fen: 'On the ceiling. Left becomes right.', mundos: ['avenida_inv', 'varjota_inv', 'floresta_inv', 'caverna_inv', 'supermercado_inv', 'lua_inv'], pass: ['vao', 'vao', 'vao', 'vao', 'vao'], jeito: { passo: 1.28, muro: .16, vem: .7, anda: .7 }, ept: 'De cabeça para baixo, o céu ficou perto. Você caiu nele.', een: 'Upside down, the sky was close. You fell into it.' },
  { id: 'universo', pt: 'Universo', en: 'Universe', fpt: 'O caminho de volta passa pelo buraco negro.', fen: 'The way home goes through the black hole.', mundos: ['lua', 'marte', 'voo_cometa', 'anel', 'sol', 'buraco'], pass: ['vao', 'vao', 'vao', 'vao'], jeito: { passo: 1.1, muro: 0, vem: 1, anda: 1, mais: 1 }, ept: 'O buraco negro mastigou tudo e cuspiu os pedaços. Falta uma descida.', een: 'The black hole chewed it all up and spat out the pieces. One slide to go.' },
];
// ordem: as novas entram antes do Avesso e do Universo, que fecham o jogo
FASES.splice(6, 0, ...FASES_D, ...FASES_E, ...FASES_F, ...FASES_H, ...FASES_I); FASES.push(FASE_FIM);
export const ORDEM_ANTIGA = [...FASES, ...FASES_G].map(f => f.id), ORDEM_2 = ['fortaleza', 'sertao', 'mercado', 'parque', 'terra', 'mar', 'jardim', 'quarto', 'banda', 'corpo', 'olimpo', 'nordica', 'egito', 'biblia', 'mosteiro', 'ruinas', 'avesso', 'universo', 'fim', 'juizo'], ORDEM_3 = ['fortaleza', 'mercado', 'parque', 'circo', 'telhados', 'sertao', 'terra', 'mar', 'jardim', 'quarto', 'banda', 'corpo', 'egito', 'olimpo', 'nordica', 'mosteiro', 'biblia', 'avesso', 'ruinas', 'universo', 'fim', 'juizo']; FASES.push(...FASES_J, ...FASES_K);
// uma descida só, na ordem em que as coisas ficam estranhas: a cidade, o mundo, o mundo visto de muito perto, o tempo dos deuses e o fim de tudo.
// o fim de cada fase leva para a seguinte. nova: ganha selo no mapa
export const VIAGENS = [
  { pt: 'Na cidade', en: 'In the city', f: ['fortaleza', 'mercado', 'parque', 'circo', 'telhados'] },
  { pt: 'Pelo mundo', en: 'Around the world', f: ['sertao', 'terra', 'mar'] },
  { pt: 'Do tamanho de uma formiga', en: 'The size of an ant', f: ['jardim', 'quarto', 'relogio', 'banda', 'corpo'] },
  { pt: 'No tempo dos deuses', en: 'In the time of gods', f: ['egito', 'olimpo', 'nordica', 'mosteiro', 'biblia'] },
  { pt: 'O fim de tudo', en: 'The end of everything', f: ['avesso', 'furacao', 'ruinas', 'universo', 'codigo', 'fim'] },
], NOVAS = ['relogio', 'furacao', 'codigo'];
const FINAIS = {
  fortaleza: ['A rua virou à esquerda e a bacia não. Entrou direto na vaga do mercado.', 'The street turned left and the basin didn’t. It went straight into the supermarket car park.'],
  mercado: ['A esteira jogou a bacia na calçada. Do outro lado da rua, o parque estava aceso.', 'The conveyor threw the basin onto the pavement. Across the street, the park had its lights on.'],
  parque: ['O último rojão caiu em cima de uma lona listrada. A bacia entrou pelo furo.', 'The last rocket landed on a striped tent. The basin went in through the hole.'],
  circo: ['O canhão disparou. Quando a fumaça baixou, era telha por todo lado.', 'The cannon fired. When the smoke cleared, there were roof tiles everywhere.'],
  telhados: ['A última casa acabou, a cidade acabou, e lá na frente tinha fogueira acesa.', 'The last house ended, the city ended, and up ahead there were bonfires.'],
  sertao: ['O balão de papel subiu, apagou, e desceu devagar no meio do mato.', 'The paper balloon rose, went out, and came down slowly in the woods.'],
  terra: ['A estrada acabou na areia.', 'The road ended in sand.'],
  mar: ['A baleia espirrou tão alto que a bacia choveu num jardim. Do tamanho de uma formiga.', 'The whale sneezed so high that the basin rained on a garden. The size of an ant.'],
  quarto: ['A criança dormiu. No escuro, só o relógio da vó continuou andando.', 'The child fell asleep. In the dark, only Grandma’s clock kept going.'],
  relogio: ['Bateu meia-noite. Os instrumentos acordaram.', 'It struck midnight. The instruments woke up.'],
  banda: ['A última nota entrou no ouvido de alguém. A bacia foi junto.', 'The last note went into someone’s ear. The basin went along.'],
  corpo: ['O coração bateu tão forte que jogou a bacia longe, no espaço e no tempo. Caiu num rio. Tinha crocodilo.', 'The heart beat so hard it threw the basin far away, in space and in time. It landed in a river. There were crocodiles.'],
  egito: ['A barca do sol entrou na noite e saiu do outro lado, num porto onde ainda se rezava para o mar.', 'The sun’s boat went into the night and came out on the other side, in a harbour where people still prayed to the sea.'],
  olimpo: ['Quem desce do Olimpo desce muito. Lá embaixo tinha outro mar, mais frio, e barco com cabeça de dragão.', 'It is a long way down from Olympus. Below was another sea, a colder one, with dragon-headed boats.'],
  nordica: ['As fogueiras apagaram uma por uma. Ficou a neve, e um sino muito longe.', 'The fires went out one by one. Only the snow was left, and a bell far away.'],
  mosteiro: ['O último sino tocou e ninguém respondeu. No silêncio, nasceu um jardim.', 'The last bell rang and nobody answered. In the silence, a garden grew.'],
  biblia: ['A estrela subiu tanto que puxou o chão junto. O mundo ficou de cabeça para baixo.', 'The star rose so high that it pulled the ground along. The world was upside down.'],
  avesso: ['O mundo desvirou, mas o vento continuou girando.', 'The world turned back over, but the wind kept spinning.'],
  furacao: ['Quando o vento foi embora, levou todo mundo junto.', 'When the wind left, it took everyone with it.'],
  universo: ['No fundo do buraco negro não tinha fim. Tinha uma tela acesa.', 'At the bottom of the black hole there was no end. There was a lit screen.'],
  codigo: ['O mundo vai ser desligado. Falta uma descida.', 'The world is about to be switched off. One slide to go.'],
  ruinas: ['A roda-gigante soltou do eixo e jogou a bacia para fora do planeta.', 'The big wheel came off its axle and threw the basin off the planet.'],
};
{ const o = VIAGENS.flatMap(v => v.f); FASES.sort((a, b) => o.indexOf(a.id) - o.indexOf(b.id)); FASES.forEach(f => { f.viagem = VIAGENS.findIndex(v => v.f.includes(f.id)); if (FINAIS[f.id]) [f.ept, f.een] = FINAIS[f.id]; }); }
// a fase da temporada fica fora da escada: é a última da lista, aberta para todo mundo, com dificuldade própria
FASES.push(...FASES_G);
// folga: medida com um piloto que reage com 0,2 s de atraso, para as batidas por minuto subirem sempre de uma fase para a outra (de 1,3 na primeira a 11 na última).
// O problema de cada fase. A primeira é a única sem nenhum.
// mira: o que cai procura você. corrente: empurra de lado. gelo: demora a virar. pulso: a velocidade dá trancos. apagao: a luz cai. usa: trechos que aparecem mais.
export const TRUQUE = {
  terra: { folga: 1.29, mira: 1, usa: ['queda', 'queda', 'ritmo'], pt: 'O que cai mira em você. Não fique parado.', en: 'Falling things aim at you. Keep moving.' },
  mar: { folga: 1.06, corrente: 2.1, usa: ['portao', 'portao'], pt: 'A correnteza empurra para os lados.', en: 'The current drags you sideways.' },
  mercado: { folga: 1.42, gelo: 1, usa: ['corredor', 'portao'], pt: 'Piso molhado: a bacia demora a virar e a parar.', en: 'Wet floor: slow to turn, slow to stop.' },
  circo: { folga: 1.46, usa: ['tempo', 'ritmo', 'corrimao'], pt: 'O picadeiro troca tudo de lugar no ritmo da banda.', en: 'The ring swaps everything to the beat.' },
  telhados: { folga: 1, gelo: .25, usa: ['corrimao', 'corrimao', 'rampa'], pt: 'Telha molhada escorrega. Vá de corrimão.', en: 'Wet tiles are slippery. Take the rails.' },
  corpo: { folga: 1.09, pulso: .42, usa: ['giro', 'queda'], pt: 'A cada batida do coração, um tranco.', en: 'Every heartbeat gives you a jolt.' },
  banda: { folga: 1.21, usa: ['tempo', 'tempo', 'tempo', 'ritmo'], pt: 'Tudo troca de lugar na batida da música.', en: 'Everything swaps places on the beat.' },
  parque: { folga: 1.51, apagao: 1, usa: ['portao', 'ritmo'], pt: 'A luz do parque vive caindo.', en: 'The park keeps losing power.' },
  jardim: { folga: 1.03, usa: ['caca', 'caca', 'caca'], pt: 'Os bichos vêm na sua direção e corrigem a mira.', en: 'The bugs come straight at you and adjust their aim.' },
  quarto: { folga: 1.06, usa: ['fecha', 'fecha', 'fecha'], pt: 'O caminho se fecha quando você chega perto.', en: 'The way shuts as you get close.' },
  sertao: { folga: 0.94, mira: 1, gelo: .2, usa: ['caca', 'fecha'], pt: 'Buscapé persegue, balão cai e a poeira escorrega.', en: 'Firecrackers chase, balloons fall and the dust is slippery.' },
  olimpo: { folga: 1.07, pulso: .26, usa: ['fecha', 'caca', 'giro'], pt: 'As portas do templo se fecham e o raio dá tranco.', en: 'The temple gates shut and the thunder jolts you.' },
  ruinas: { folga: 0.73, gelo: .35, apagao: 1, usa: ['queda', 'tempo', 'fecha'], pt: 'Tudo despenca, o chão é pó e a luz falha.', en: 'Things collapse, the ground is dust and the light fails.' },
  nordica: { folga: 1.03, pulso: .3, mira: 1, usa: ['giro', 'caca'], pt: 'O martelo bate e dá tranco. O que cai mira em você.', en: 'The hammer falls and jolts you. Falling things aim at you.' },
  biblia: { folga: 1.38, corrente: 3.2, usa: ['corredor', 'portao', 'corredor'], pt: 'O caminho é estreito e o vento empurra.', en: 'The path is narrow and the wind pushes.' },
  mosteiro: { folga: 0.97, pulso: .3, usa: ['tempo', 'ritmo', 'tempo'], pt: 'O sino bate: um tranco na bacia e tudo troca de lugar.', en: 'The bell tolls: the basin jolts and everything swaps places.' },
  egito: { folga: 1.16, mira: 1, corrente: 3, usa: ['queda', 'caca', 'corredor'], pt: 'O vento do deserto empurra e o que cai procura você.', en: 'The desert wind pushes and falling things look for you.' },
  juizo: { folga: 1.14, corrente: 2.6, usa: ['fecha', 'queda', 'tempo'], pt: 'O fogo empurra e as portas se fecham.', en: 'The fire pushes and the gates shut.' },
  relogio: { folga: 1.05, pulso: .2, usa: ['tempo', 'tempo', 'giro', 'ritmo'], pt: 'A cada tique, um tranco, e tudo troca de lugar.', en: 'Every tick jolts you, and everything swaps places.' },
  furacao: { folga: 1.02, corrente: 4.2, mira: 1, usa: ['giro', 'queda', 'caca', 'portao'], pt: 'O vento empurra com força e o que ele levou cai em você.', en: 'The wind shoves hard, and what it took falls on you.' },
  codigo: { folga: 0.76, apagao: 1, gelo: .15, usa: ['tempo', 'fecha', 'caca', 'corredor'], pt: 'As janelas abrem na sua frente e a tela pisca. No fim, tudo vira.', en: 'Windows pop up in your way and the screen flickers. At the end, it all flips.' },
  avesso: { folga: 1.15, usa: ['fecha'], pt: 'De cabeça para baixo: esquerda e direita trocam.', en: 'Upside down: left and right are swapped.' },
  universo: { folga: 1.14, corrente: 4, apagao: 1, usa: ['caca', 'tempo'], pt: 'O buraco negro puxa, apaga e atira.', en: 'The black hole pulls, dims and throws.' },
  fim: { folga: 0.94, mira: 1, corrente: 3.2, apagao: 1, pulso: .22, usa: ['caca', 'fecha', 'tempo', 'queda'], pt: 'Tudo ao mesmo tempo. Leve ajuda.', en: 'Everything at once. Bring help.' },
};
