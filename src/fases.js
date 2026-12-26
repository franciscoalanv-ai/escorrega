// Em toda troca de lugar a pista acaba e é preciso pular na faixa. Quem cai do outro lado bate no chão, e o lugar novo nasce dali.
// 'vao': pula. 'passaro': alguém carrega.
// jeito: o que torna cada fase difícil do seu modo. passo: folga entre obstáculos. muro: chance de ter que pular. vem: quem vem de frente. anda: quem atravessa.
import { FASES_D } from './fases_d.js';
import { FASES_E } from './fases_e.js';
import { FASES_F } from './fases_f.js';
import { FASES_G } from './fases_g.js';
import { FASES_H } from './fases_h.js';
import { FASES_I } from './fases_i.js';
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
export const ORDEM_ANTIGA = [...FASES, ...FASES_G].map(f => f.id);
// as seis viagens: cada uma junta fases do mesmo mundo, e o fim de uma fase leva para a seguinte
export const VIAGENS = [
  { pt: 'Perto de casa', en: 'Close to home', f: ['fortaleza', 'sertao', 'mercado', 'parque'] },
  { pt: 'Natureza', en: 'Nature', f: ['terra', 'mar', 'jardim'] },
  { pt: 'Tamanho de formiga', en: 'Ant size', f: ['quarto', 'banda', 'corpo'] },
  { pt: 'Deuses e lendas', en: 'Gods and legends', f: ['olimpo', 'nordica', 'egito'] },
  { pt: 'Céu e silêncio', en: 'Sky and silence', f: ['biblia', 'mosteiro'] },
  { pt: 'Fim dos tempos', en: 'End of times', f: ['ruinas', 'avesso', 'universo', 'fim'] },
];
const FINAIS = {
  fortaleza: ['A rua acabou, o asfalto acabou, e lá na frente tinha fogueira acesa.', 'The street ran out, then the asphalt, and up ahead there were bonfires.'],
  sertao: ['O balão desceu devagar e pousou na vaga do mercado.', 'The balloon came down slowly and landed in the supermarket car park.'],
  mercado: ['A esteira jogou a bacia na calçada. Do outro lado da rua, o parque estava aceso.', 'The conveyor threw the basin onto the pavement. Across the street, the park had its lights on.'],
  parque: ['O último rojão levou a bacia por cima da cidade. Ela caiu no meio do mato.', 'The last rocket took the basin over the city. It fell deep in the woods.'],
  terra: ['A estrada acabou na areia.', 'The road ended in sand.'],
  mar: ['A baleia espirrou tão alto que a bacia choveu num jardim. Do tamanho de uma formiga.', 'The whale sneezed so high that the basin rained on a garden. The size of an ant.'],
  quarto: ['A criança dormiu. Os instrumentos acordaram.', 'The child fell asleep. The instruments woke up.'],
  banda: ['A última nota entrou no ouvido de alguém. A bacia foi junto.', 'The last note went into someone’s ear. The basin went along.'],
  corpo: ['O coração bateu tão forte que jogou a bacia longe. Caiu num porto onde ainda se rezava para o mar.', 'The heart beat so hard it threw the basin far away. It landed in a harbour where people still prayed to the sea.'],
  olimpo: ['Quem desce do Olimpo desce muito. Lá embaixo tinha outro mar, mais frio, e barco com cabeça de dragão.', 'It is a long way down from Olympus. Below was another sea, a colder one, with dragon-headed boats.'],
  nordica: ['As fogueiras apagaram uma por uma. Quando clareou, era um rio. Tinha crocodilo.', 'The fires went out one by one. When it got light, it was a river. There were crocodiles.'],
  egito: ['A barca do sol entrou na noite. Ficou o escuro inteiro, e depois nasceu um jardim.', 'The sun’s boat went into the night. Only the dark was left, and then a garden grew.'],
  mosteiro: ['O último sino tocou e ninguém respondeu. Já não morava ninguém no mundo.', 'The last bell rang and nobody answered. Nobody lived in the world anymore.'],
  ruinas: ['A roda-gigante soltou do eixo e virou o mundo junto. O chão foi parar no teto.', 'The big wheel came off its axle and turned the world over. The ground ended up on the ceiling.'],
};
{ const o = VIAGENS.flatMap(v => v.f); FASES.sort((a, b) => o.indexOf(a.id) - o.indexOf(b.id)); FASES.forEach(f => { f.viagem = VIAGENS.findIndex(v => v.f.includes(f.id)); if (FINAIS[f.id]) [f.ept, f.een] = FINAIS[f.id]; }); }
// a fase da temporada fica fora da escada: é a última da lista, aberta para todo mundo, com dificuldade própria
FASES.push(...FASES_G);
// O problema de cada fase. A primeira é a única sem nenhum.
// mira: o que cai procura você. corrente: empurra de lado. gelo: demora a virar. pulso: a velocidade dá trancos. apagao: a luz cai. usa: trechos que aparecem mais.
export const TRUQUE = {
  terra: { folga: 1.5, mira: 1, usa: ['queda', 'queda', 'ritmo'], pt: 'O que cai mira em você. Não fique parado.', en: 'Falling things aim at you. Keep moving.' },
  mar: { folga: 1.75, corrente: 2.1, usa: ['portao', 'portao'], pt: 'A correnteza empurra para os lados.', en: 'The current drags you sideways.' },
  mercado: { folga: 1.16, gelo: 1, usa: ['corredor', 'portao'], pt: 'Piso molhado: a bacia demora a virar e a parar.', en: 'Wet floor: slow to turn, slow to stop.' },
  corpo: { folga: 1.32, pulso: .42, usa: ['giro', 'queda'], pt: 'A cada batida do coração, um tranco.', en: 'Every heartbeat gives you a jolt.' },
  banda: { folga: 1.17, usa: ['tempo', 'tempo', 'tempo', 'ritmo'], pt: 'Tudo troca de lugar na batida da música.', en: 'Everything swaps places on the beat.' },
  parque: { folga: 1.0, apagao: 1, usa: ['portao', 'ritmo'], pt: 'A luz do parque vive caindo.', en: 'The park keeps losing power.' },
  jardim: { folga: 1.12, usa: ['caca', 'caca', 'caca'], pt: 'Os bichos vêm na sua direção e corrigem a mira.', en: 'The bugs come straight at you and adjust their aim.' },
  quarto: { folga: 1.05, usa: ['fecha', 'fecha', 'fecha'], pt: 'O caminho se fecha quando você chega perto.', en: 'The way shuts as you get close.' },
  sertao: { folga: 0.84, mira: 1, gelo: .2, usa: ['caca', 'fecha'], pt: 'Buscapé persegue, balão cai e a poeira escorrega.', en: 'Firecrackers chase, balloons fall and the dust is slippery.' },
  olimpo: { folga: 1.34, pulso: .26, usa: ['fecha', 'caca', 'giro'], pt: 'As portas do templo se fecham e o raio dá tranco.', en: 'The temple gates shut and the thunder jolts you.' },
  ruinas: { folga: 0.86, gelo: .35, apagao: 1, usa: ['queda', 'tempo', 'fecha'], pt: 'Tudo despenca, o chão é pó e a luz falha.', en: 'Things collapse, the ground is dust and the light fails.' },
  nordica: { folga: 1.17, pulso: .3, mira: 1, usa: ['giro', 'caca'], pt: 'O martelo bate e dá tranco. O que cai mira em você.', en: 'The hammer falls and jolts you. Falling things aim at you.' },
  biblia: { folga: 1.4, corrente: 3.2, usa: ['corredor', 'portao', 'corredor'], pt: 'O caminho é estreito e o vento empurra.', en: 'The path is narrow and the wind pushes.' },
  mosteiro: { folga: 1.07, pulso: .3, usa: ['tempo', 'ritmo', 'tempo'], pt: 'O sino bate: um tranco na bacia e tudo troca de lugar.', en: 'The bell tolls: the basin jolts and everything swaps places.' },
  egito: { folga: 1.28, mira: 1, corrente: 3, usa: ['queda', 'caca', 'corredor'], pt: 'O vento do deserto empurra e o que cai procura você.', en: 'The desert wind pushes and falling things look for you.' },
  juizo: { folga: 1.2, corrente: 2.6, usa: ['fecha', 'queda', 'tempo'], pt: 'O fogo empurra e as portas se fecham.', en: 'The fire pushes and the gates shut.' },
  avesso: { folga: 1.34, usa: ['fecha'], pt: 'De cabeça para baixo: esquerda e direita trocam.', en: 'Upside down: left and right are swapped.' },
  universo: { folga: 1.27, corrente: 4, apagao: 1, usa: ['caca', 'tempo'], pt: 'O buraco negro puxa, apaga e atira.', en: 'The black hole pulls, dims and throws.' },
  fim: { folga: 1.08, mira: 1, corrente: 3.2, apagao: 1, pulso: .22, usa: ['caca', 'fecha', 'tempo', 'queda'], pt: 'Tudo ao mesmo tempo. Leve ajuda.', en: 'Everything at once. Bring help.' },
};
