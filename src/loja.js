// Personagens mudam só a aparência. Escorregadores têm poder. `real` = vendido por dinheiro no futuro; fica bloqueado até existir pagamento.
export const PERSONAGENS = [
  { id: 'crianca', pt: 'Teco', en: 'Teco', preco: 0, dpt: 'Só queria lavar a bacia.', den: 'He only meant to wash the basin.' },
  { id: 'vo', pt: 'Vó Lourdes', en: 'Grandma Lourdes', preco: 150 },
  { id: 'gato', pt: 'Gato laranja', en: 'Orange cat', preco: 300 },
  { id: 'surfista', pt: 'Surfista', en: 'Surfer', preco: 450 },
  { id: 'mergulhador', pt: 'Mergulhadora', en: 'Diver', preco: 600 },
  { id: 'pescador', pt: 'Pescador', en: 'Fisherman', preco: 750 },
  { id: 'esqueleto', pt: 'Esqueleto', en: 'Skeleton', preco: 950 },
  { id: 'bailarina', pt: 'Bailarina', en: 'Ballerina', preco: 1200 },
  { id: 'astronauta', pt: 'Astronauta', en: 'Astronaut', preco: 1550 },
  { id: 'robo', pt: 'Robô', en: 'Robot', preco: 2000 },
  { id: 'et', pt: 'ET', en: 'Alien', preco: 2500 },
  { id: 'dino', pt: 'Dinossauro', en: 'Dinosaur', real: 'R$ 3,90' },
  { id: 'vaqueiro', pt: 'Vaqueiro', en: 'Cowhand', real: 'R$ 3,90' },
  { id: 'dragao', pt: 'Dragão', en: 'Dragon', real: 'R$ 7,90' },
];
// 3 por moedas (ajuda pequena), 5 por dinheiro (quanto mais caro, melhor) e 4 que são só visual.
export const ESCORREGADORES = [
  { id: 'bacia', pt: 'Bacia da vó', en: 'Grandma’s basin', preco: 0, dpt: 'Foi com ela que tudo começou.', den: 'It all started with this one.' },
  { id: 'boia', pt: 'Boia de pneu', en: 'Inner tube', preco: 300, pulo: 1.1, dpt: 'Pula um pouco mais alto.', den: 'Jumps a little higher.' },
  { id: 'papelao', pt: 'Caixa de papelão', en: 'Cardboard box', preco: 700, vira: 1.14, dpt: 'Vira um pouco mais rápido.', den: 'Turns a little faster.' },
  { id: 'prancha', pt: 'Prancha', en: 'Surfboard', preco: 1200, fino: .14, dpt: 'Passa mais perto sem bater.', den: 'Slips by closer without crashing.' },
  { id: 'carrinho', pt: 'Carrinho de mercado', en: 'Shopping cart', real: 'R$ 3,90', dura: 2, dpt: 'O ímã dura o dobro.', den: 'The magnet lasts twice as long.' },
  { id: 'skate', pt: 'Skate', en: 'Skateboard', real: 'R$ 5,90', comeca: 'turbo', dura: 1.4, dpt: 'Começa a fase com um arranque.', den: 'Starts the stage with a boost.' },
  { id: 'pizza', pt: 'Pizza', en: 'Pizza', real: 'R$ 7,90', dobro: .5, dpt: 'Metade das moedas vale por duas.', den: 'Half of the coins count twice.' },
  { id: 'disco', pt: 'Disco voador', en: 'Flying saucer', real: 'R$ 9,90', pulo: 1.22, plana: .55, vidas: 1, dpt: 'Pula alto, plana e aguenta uma batida a mais.', den: 'Jumps high, glides and survives one more crash.' },
  { id: 'foguete', pt: 'Foguete', en: 'Rocket', real: 'R$ 14,90', ima: 14, comeca: 'turbo', vidas: 1, dpt: 'Puxa todas as moedas, arranca na frente e tem uma vida a mais.', den: 'Pulls in every coin, starts with a boost and has one more life.' },
  { id: 'melancia', pt: 'Meia melancia', en: 'Half a watermelon', real: 'R$ 2,90', pele: 1, dpt: 'Só visual.', den: 'Looks only.' },
  { id: 'banheira', pt: 'Banheira', en: 'Bathtub', real: 'R$ 2,90', pele: 1, dpt: 'Só visual.', den: 'Looks only.' },
  { id: 'tapete', pt: 'Tapete voador', en: 'Flying carpet', real: 'R$ 4,90', pele: 1, dpt: 'Só visual.', den: 'Looks only.' },
  { id: 'dourada', pt: 'Bacia de ouro', en: 'Golden basin', real: 'R$ 6,90', pele: 1, dpt: 'Só visual.', den: 'Looks only.' },
  { id: 'jangada', pt: 'Jangada da temporada', en: 'Season raft', real: 'Passe', passe: 1, pele: 1, dpt: 'Vem no passe da temporada.', den: 'Comes with the season pass.' },
];
// Passe da temporada: as missões já valem moedas para todo mundo. Quem tiver o passe ganha também a segunda coluna (bloqueado até existir pagamento).
export const PASSE = { preco: 'R$ 19,90', missoes: [
  { id: 'moedas1', de: 'moedas', n: 100, da: 50, pt: 'Pegar 100 moedas', en: 'Take 100 coins' },
  { id: 'vaos', de: 'vaos', n: 10, da: 80, pt: 'Atravessar 10 vãos', en: 'Clear 10 gaps' },
  { id: 'imas', de: 'imas', n: 5, da: 80, pt: 'Pegar 5 ímãs', en: 'Pick up 5 magnets' },
  { id: 'fases', de: 'fases', n: 3, da: 150, pt: 'Terminar 3 fases diferentes', en: 'Finish 3 different stages', p: 'vaqueiro' },
  { id: 'limpa', de: 'limpas', n: 1, da: 150, pt: 'Terminar uma fase sem bater', en: 'Finish a stage without a crash', p: 'tapete' },
  { id: 'moedas2', de: 'moedas', n: 1000, da: 250, pt: 'Pegar 1.000 moedas', en: 'Take 1,000 coins', p: 'dourada' },
  { id: 'todas', de: 'fases', n: 8, da: 500, pt: 'Terminar as 8 fases', en: 'Finish all 8 stages', p: 'dragao' },
] };
// Na pista só existe o ímã. Turbo e escudo são de alguns escorregadores.
export const PODERES = { ima: { pt: 'Ímã', en: 'Magnet', t: 9, cor: '#ff6a6a' }, turbo: { pt: 'Turbo', en: 'Boost', t: 4, cor: '#6ff0ff' }, escudo: { pt: 'Escudo', en: 'Shield', t: 25, cor: '#7dffc8' }, dobro: { pt: 'Moeda em dobro', en: 'Double coins', t: 11, cor: '#d9b8ff' }, calma: { pt: 'Tempo lento', en: 'Slow time', t: 6, cor: '#c8b4ff' }, vida: { pt: 'Mais uma vida', en: 'Extra life', t: 0, cor: '#ff7a8a' } };
