// Personagens mudam só a aparência. Escorregadores têm poder. `real` = vendido por dinheiro no futuro; fica bloqueado até existir pagamento.
export const PERSONAGENS = [
  { id: 'crianca', pt: 'Teco', en: 'Teco', preco: 0 },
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
export const ESCORREGADORES = [
  { id: 'bacia', pt: 'Bacia de alumínio', en: 'Aluminium basin', preco: 0, dpt: 'Equilibrada em tudo.', den: 'Balanced in everything.' },
  { id: 'boia', pt: 'Boia de pneu', en: 'Inner tube', preco: 200, pulo: 1.13, dpt: 'Pula mais alto.', den: 'Jumps higher.' },
  { id: 'papelao', pt: 'Caixa de papelão', en: 'Cardboard box', preco: 300, vira: 1.25, dpt: 'Vira mais rápido.', den: 'Turns faster.' },
  { id: 'melancia', pt: 'Meia melancia', en: 'Half a watermelon', preco: 450, ima: 1.6, dpt: 'Puxa as moedas de perto.', den: 'Pulls nearby coins in.' },
  { id: 'skate', pt: 'Skate', en: 'Skateboard', preco: 650, comeca: 'turbo', vira: 1.12, dpt: 'Começa cada fase com turbo.', den: 'Starts every stage with a boost.' },
  { id: 'banheira', pt: 'Banheira', en: 'Bathtub', preco: 900, vidas: 1, dpt: 'Aguenta uma batida a mais.', den: 'Survives one more crash.' },
  { id: 'pizza', pt: 'Pizza', en: 'Pizza', preco: 1200, dobro: .3, dpt: 'Uma em cada três moedas vale duas.', den: 'One coin in three counts as two.' },
  { id: 'prancha', pt: 'Prancha', en: 'Surfboard', preco: 1600, comeca: 'escudo', pulo: 1.1, dpt: 'Começa cada fase com escudo.', den: 'Starts every stage with a shield.' },
  { id: 'disco', pt: 'Disco voador', en: 'Flying saucer', preco: 2200, pulo: 1.3, plana: .5, ima: 1, dpt: 'Pula alto, plana e puxa moedas.', den: 'Jumps high, glides, pulls coins in.' },
  { id: 'carrinho', pt: 'Carrinho de mercado', en: 'Shopping cart', real: 'R$ 3,90', dura: 1.6, dpt: 'Os poderes duram mais.', den: 'Powers last longer.' },
  { id: 'tapete', pt: 'Tapete voador', en: 'Flying carpet', real: 'R$ 4,90', plana: .4, pulo: 1.25, vira: 1.2, dpt: 'Plana e vira mais rápido.', den: 'Glides and turns faster.' },
  { id: 'foguete', pt: 'Foguete', en: 'Rocket', real: 'R$ 7,90', comeca: 'turbo', dura: 1.5, vidas: 1, dpt: 'Turbo na largada e uma vida a mais.', den: 'Boost at the start and one more life.' },
];
export const PODERES = { ima: { pt: 'Ímã', en: 'Magnet', t: 9, cor: '#ff6a6a' }, turbo: { pt: 'Turbo', en: 'Boost', t: 4, cor: '#6ff0ff' }, escudo: { pt: 'Escudo', en: 'Shield', t: 25, cor: '#7dffc8' }, dobro: { pt: 'Moeda em dobro', en: 'Double coins', t: 11, cor: '#d9b8ff' }, calma: { pt: 'Tempo lento', en: 'Slow time', t: 6, cor: '#c8b4ff' }, vida: { pt: 'Mais uma vida', en: 'Extra life', t: 0, cor: '#ff7a8a' } };
