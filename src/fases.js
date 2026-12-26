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
  { id: 'fortaleza', pt: 'Fortaleza', en: 'Fortaleza', fpt: 'A bacia da vó escapou no calçadão.', fen: 'Grandma’s basin got loose on the seafront.', mundos: ['beiramar', 'jangadas', 'voo_orla', 'varjota', 'shopping', 'avenida'], pass: ['vao', 'vao', 'vao', 'vao'], jeito: { passo: 1.14, muro: .10, vem: .5, anda: .4 }, ept: 'A avenida acabou no mato. A bacia não parou.', een: 'The avenue ended in the woods. The basin didn’t stop.' },
  { id: 'terra', pt: 'Planeta Terra', en: 'Planet Earth', fpt: 'Aqui o que mais se faz é pular.', fen: 'Here you mostly have to jump.', mundos: ['floresta', 'caverna', 'deserto', 'estrada', 'nuvens', 'neve'], pass: ['vao', 'vao', 'vao', 'passaro', 'passaro'], jeito: { passo: 1.06, muro: .38, vem: .8, anda: .5 }, ept: 'A neve derreteu e virou praia.', een: 'The snow melted into a beach.' },
  { id: 'mar', pt: 'Fundo do mar', en: 'Bottom of the sea', fpt: 'Tudo nada na sua frente.', fen: 'Everything swims across your way.', mundos: ['praia', 'mar', 'voo_raia', 'naufragio', 'abismo', 'baleia'], pass: ['vao', 'vao', 'vao', 'vao'], jeito: { passo: 1.14, muro: 0, vem: .6, anda: .85 }, ept: 'A baleia espirrou. Você caiu na vaga do mercado.', een: 'The whale sneezed. You landed in the supermarket car park.' },
  { id: 'mercado', pt: 'Compras do mês', en: 'Grocery run', fpt: 'Corredor apertado e carrinho solto.', fen: 'Tight aisles and runaway carts.', mundos: ['estacionamento', 'supermercado', 'hortifruti', 'congelados', 'esteira'], pass: ['vao', 'vao', 'vao', 'vao'], jeito: { passo: 1.07, muro: .24, vem: 1, anda: .8, mais: 1 }, ept: 'Alguém passou o caixa e engoliu a compra. Com você dentro.', een: 'Someone paid and swallowed the groceries. You included.' },
  { id: 'corpo', pt: 'Corpo humano', en: 'Human body', fpt: 'Por dentro, a pista dá a volta.', fen: 'Inside, the track wraps around you.', mundos: ['cabelo', 'pele', 'garganta', 'estomago', 'bacteria', 'arteria'], pass: ['vao', 'vao', 'vao', 'vao', 'vao'], jeito: { passo: 1.32, muro: .14, vem: .8, anda: .6 }, ept: 'O coração batia no ritmo de uma banda.', een: 'The heart was beating along with a band.' },
  { id: 'banda', pt: 'A banda', en: 'The band', fpt: 'Tudo pula no tempo da música.', fen: 'Everything jumps to the beat.', mundos: ['piano', 'violao', 'bateria', 'vinil', 'caixasom'], pass: ['vao', 'vao', 'vao', 'vao'], jeito: { passo: 1.15, muro: .28, vem: .8, anda: .8 }, ept: 'A banda foi tocar no parque. A bacia foi junto.', een: 'The band went to play at the park. The basin tagged along.' },
  { id: 'avesso', pt: 'Avesso', en: 'Inside out', fpt: 'Pelo teto. Esquerda vira direita.', fen: 'On the ceiling. Left becomes right.', mundos: ['avenida_inv', 'varjota_inv', 'floresta_inv', 'caverna_inv', 'supermercado_inv', 'lua_inv'], pass: ['vao', 'vao', 'vao', 'vao', 'vao'], jeito: { passo: 1.28, muro: .16, vem: .7, anda: .7 }, ept: 'De cabeça para baixo, o céu ficou perto. Você caiu nele.', een: 'Upside down, the sky was close. You fell into it.' },
  { id: 'universo', pt: 'Universo', en: 'Universe', fpt: 'O caminho de volta passa pelo buraco negro.', fen: 'The way home goes through the black hole.', mundos: ['sol', 'lua', 'marte', 'voo_cometa', 'anel', 'buraco'], pass: ['vao', 'vao', 'vao', 'vao'], jeito: { passo: 1.1, muro: 0, vem: 1, anda: 1, mais: 1 }, ept: 'O buraco negro mastigou tudo e cuspiu os pedaços. Falta uma descida.', een: 'The black hole chewed it all up and spat out the pieces. One slide to go.' },
];
// ordem: as novas entram antes do Avesso e do Universo, que fecham o jogo
FASES.splice(6, 0, ...FASES_D, ...FASES_E, ...FASES_F, ...FASES_H, ...FASES_I); FASES.push(FASE_FIM);
// a fase da temporada fica fora da escada: é a última da lista, aberta para todo mundo, com dificuldade própria
FASES.push(...FASES_G);
// O problema de cada fase. A primeira é a única sem nenhum.
// mira: o que cai procura você. corrente: empurra de lado. gelo: demora a virar. pulso: a velocidade dá trancos. apagao: a luz cai. usa: trechos que aparecem mais.
export const TRUQUE = {
  terra: { folga: 1.5, mira: 1, usa: ['queda', 'queda', 'ritmo'], pt: 'O que cai mira em você. Não fique parado.', en: 'Falling things aim at you. Keep moving.' },
  mar: { folga: 1.6, corrente: 3.9, usa: ['portao', 'corredor'], pt: 'A correnteza empurra para os lados.', en: 'The current drags you sideways.' },
  mercado: { folga: 1.16, gelo: 1, usa: ['corredor', 'portao'], pt: 'Piso molhado: a bacia demora a virar e a parar.', en: 'Wet floor: slow to turn, slow to stop.' },
  corpo: { folga: 1.32, pulso: .42, usa: ['giro', 'queda'], pt: 'A cada batida do coração, um tranco.', en: 'Every heartbeat gives you a jolt.' },
  banda: { folga: 1.17, usa: ['tempo', 'tempo', 'tempo', 'ritmo'], pt: 'Tudo troca de lugar na batida da música.', en: 'Everything swaps places on the beat.' },
  parque: { folga: 1.0, apagao: 1, usa: ['portao', 'ritmo'], pt: 'A luz do parque vive caindo.', en: 'The park keeps losing power.' },
  jardim: { folga: 1.12, usa: ['caca', 'caca', 'caca'], pt: 'Os bichos vêm na sua direção e corrigem a mira.', en: 'The bugs come straight at you and adjust their aim.' },
  quarto: { folga: 1.05, usa: ['fecha', 'fecha', 'fecha'], pt: 'O caminho se fecha quando você chega perto.', en: 'The way shuts as you get close.' },
  sertao: { folga: 0.84, mira: 1, gelo: .2, usa: ['caca', 'fecha'], pt: 'Buscapé persegue, balão cai e a poeira escorrega.', en: 'Firecrackers chase, balloons fall and the dust is slippery.' },
  olimpo: { folga: 1.17, pulso: .26, usa: ['fecha', 'caca', 'giro'], pt: 'As portas do templo se fecham e o raio dá tranco.', en: 'The temple gates shut and the thunder jolts you.' },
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
