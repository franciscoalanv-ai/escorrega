// rar: c comum, i incomum (as duas sem poder), r raro (moedas, com poder), l lendário (diamantes), h herói (só no Passe Herói ou no baú). rasto: o que o herói deixa atrás dele.
export const PERSONAGENS = [
  { id: 'crianca', pt: 'Teco', en: 'Teco', rar: 'c', preco: 0, dpt: 'Só queria lavar a bacia.', den: 'He only meant to wash the basin.' },
  { id: 'vo', pt: 'Vó Lourdes', en: 'Grandma Lourdes', rar: 'c', preco: 2500 },
  { id: 'gato', pt: 'Gato laranja', en: 'Orange cat', rar: 'c', preco: 2500 },
  { id: 'surfista', pt: 'Surfista', en: 'Surfer', rar: 'c', preco: 3000 },
  { id: 'mergulhador', pt: 'Mergulhadora', en: 'Diver', rar: 'c', preco: 3500 },
  { id: 'pescador', pt: 'Pescador', en: 'Fisherman', rar: 'c', preco: 2800 },
  { id: 'esqueleto', pt: 'Esqueleto', en: 'Skeleton', rar: 'c', preco: 3800 },
  { id: 'bailarina', pt: 'Bailarina', en: 'Ballerina', rar: 'c', preco: 4800 },
  { id: 'astronauta', pt: 'Astronauta', en: 'Astronaut', rar: 'i', preco: 7000 },
  { id: 'robo', pt: 'Robô', en: 'Robot', rar: 'i', preco: 8000 },
  { id: 'et', pt: 'ET', en: 'Alien', rar: 'i', preco: 9000 },
  { id: 'dino', pt: 'Dinossauro', en: 'Dinosaur', rar: 'i', preco: 10000 },
  { id: 'vaqueiro', pt: 'Vaqueiro', en: 'Cowhand', rar: 'c', preco: 4200 },
  { id: 'dragao', pt: 'Dragão', en: 'Dragon', rar: 'l', dia: 900, brasa: 40, dpt: 'A cada 40 moedas ele cospe fogo e atravessa tudo.', den: 'Every 40 coins he breathes fire and goes through anything.' },
  { id: 'sanfoneiro', pt: 'Sanfoneiro', en: 'Accordion player', rar: 'i', preco: 6000 },
  { id: 'zabumbeira', pt: 'Zabumbeira', en: 'Drummer', rar: 'i', preco: 6000 },
  { id: 'trianguleiro', pt: 'Trianguleiro', en: 'Triangle player', rar: 'i', preco: 6000 },
  { id: 'equilibrista', pt: 'Biu Equilibrista', en: 'Biu the acrobat', rar: 'r', preco: 25000, fino: .10, raspa: 2, dpt: 'Raspão vale o dobro e passa mais perto.', den: 'Close shaves pay double, and he slips by closer.' },
  { id: 'rezadeira', pt: 'Dona Zefa', en: 'Dona Zefa', rar: 'l', dia: 400, vidas: 1, cura: 1, dpt: 'Uma vida a mais, e cada lugar novo cura duas batidas.', den: 'One more life, and each new place heals two crashes.' },
  { id: 'relojoeiro', pt: 'Seu Tempo', en: 'Mr. Time', rar: 'l', dia: 700, lento: .84, dpt: 'O mundo inteiro passa mais devagar.', den: 'The whole world goes by slower.' },
  { id: 'medusa', pt: 'Medusa', en: 'Medusa', rar: 'r', preco: 15000, fino: .10, dpt: 'Os obstáculos ficam de pedra: você passa mais perto sem bater.', den: 'Things turn to stone: you slip by closer without crashing.' },
  { id: 'minotauro', pt: 'Minotauro', en: 'Minotaur', rar: 'r', preco: 16500, comeca: 'turbo', dpt: 'Sai na investida: começa cada fase com um turbo.', den: 'Charges out: starts every stage with a boost.' },
  { id: 'icaro', pt: 'Ícaro', en: 'Icarus', rar: 'r', preco: 20000, plana: .74, dpt: 'Plana um pouco no ar.', den: 'Glides a little.' },
  { id: 'netuno', pt: 'Netuno', en: 'Neptune', rar: 'r', preco: 22000, ima: 3, dpt: 'Puxa as moedas que passam perto.', den: 'Pulls in nearby coins.' },
  { id: 'atena', pt: 'Atena', en: 'Athena', rar: 'l', dia: 500, fino: .16, raspa: 3, dpt: 'Passa rente a tudo, e cada raspão paga o triplo.', den: 'Slips by everything, and close shaves pay triple.' },
  { id: 'zeusinho', pt: 'Zeusinho', en: 'Little Zeus', rar: 'l', dia: 600, comeca: 'turbo', dura: 1.7, dpt: 'Arranca com um raio, e todo poder dura muito mais.', den: 'Starts with a bolt, and every power lasts much longer.' },
  { id: 'sucateira', pt: 'Sucateira', en: 'Scrapper', rar: 'r', preco: 18000, cura: 1, dpt: 'Cada lugar novo conserta duas batidas.', den: 'Each new place mends two crashes.' },
  { id: 'anjinho', pt: 'Anjinho', en: 'Little angel', rar: 'h', dia: 1500, heroi: 1, plana: .62, asa: 1, rasto: 'pena', dpt: 'Voa de asa aberta. Uma vez por fase, as asas seguram a batida que ia te parar.', den: 'Flies with open wings. Once per stage they take the hit that would stop you.' },
  { id: 'diabinho', pt: 'Diabinho', en: 'Little devil', rar: 'h', dia: 1500, heroi: 1, brasa: 25, rasto: 'fogo', dpt: 'Deixa fogo por onde passa. A cada 25 moedas, atravessa tudo em chamas.', den: 'Leaves fire behind. Every 25 coins, he burns through anything.' },
  { id: 'lourdinha', pt: 'Lourdinha', en: 'Little Lourdes', rar: 'l', passe: 1, vidas: 1, raspa: 2, dpt: 'A vó aos oito anos. Uma vida a mais e raspão em dobro. Vem no Passe Lendário.', den: 'Grandma at eight. One more life, and close shaves pay double. Comes with the Legendary Pass.' },
];
// a mesma escada dos personagens
export const ESCORREGADORES = [
  { id: 'bacia', pt: 'Bacia da vó', en: 'Grandma’s basin', rar: 'c', preco: 0, dpt: 'Foi com ela que tudo começou.', den: 'It all started with this one.' },
  { id: 'boia', pt: 'Boia de pneu', en: 'Inner tube', rar: 'c', preco: 2500 },
  { id: 'papelao', pt: 'Caixa de papelão', en: 'Cardboard box', rar: 'c', preco: 2500 },
  { id: 'prancha', pt: 'Prancha', en: 'Surfboard', rar: 'i', preco: 6000 },
  { id: 'lanterna', pt: 'Bacia lanterna', en: 'Lantern basin', rar: 'r', preco: 15000, luz: 1, dpt: 'Quando tudo apaga, ela ilumina em volta.', den: 'When it all goes dark, it lights the way.' },
  { id: 'carrinho', pt: 'Carrinho de mercado', en: 'Shopping cart', rar: 'r', preco: 16000, dura: 2, dpt: 'Todo poder dura o dobro.', den: 'Every power lasts twice as long.' },
  { id: 'skate', pt: 'Skate', en: 'Skateboard', rar: 'r', preco: 18500, comeca: 'turbo', dura: 1.4, dpt: 'Começa a fase com um arranque.', den: 'Starts the stage with a boost.' },
  { id: 'pizza', pt: 'Pizza', en: 'Pizza', rar: 'r', preco: 22000, dobro: .5, dpt: 'Metade das moedas vale por duas.', den: 'Half of the coins count twice.' },
  { id: 'disco', pt: 'Disco voador', en: 'Flying saucer', rar: 'l', dia: 600, pulo: 1.22, plana: .55, vidas: 1, dpt: 'Pula alto, plana e aguenta uma batida a mais.', den: 'Jumps high, glides and survives one more crash.' },
  { id: 'foguete', pt: 'Foguete', en: 'Rocket', rar: 'l', dia: 800, ima: 14, comeca: 'turbo', vidas: 1, dpt: 'Puxa todas as moedas, arranca na frente e tem uma vida a mais.', den: 'Pulls in every coin, starts with a boost and has one more life.' },
  { id: 'melancia', pt: 'Meia melancia', en: 'Half a watermelon', rar: 'c', preco: 2800 },
  { id: 'banheira', pt: 'Banheira', en: 'Bathtub', rar: 'c', preco: 4200 },
  { id: 'tapete', pt: 'Tapete voador', en: 'Flying carpet', rar: 'r', preco: 25000, plana: .62, dpt: 'Voa de verdade: demora a cair.', den: 'Really flies: takes its time coming down.' },
  { id: 'dourada', pt: 'Bacia de ouro', en: 'Golden basin', rar: 'l', dia: 400, dobro: .8, ima: 2, dpt: 'Quase toda moeda vale por duas.', den: 'Almost every coin counts twice.' },
  { id: 'balaio', pt: 'Balaio de pesca', en: 'Fishing basket', rar: 'c', preco: 2800 },
  { id: 'ovo', pt: 'Casca de ovo', en: 'Eggshell', rar: 'c', preco: 3200 },
  { id: 'caixinha', pt: 'Caixinha de música', en: 'Music box', rar: 'c', preco: 4800 },
  { id: 'chapeu', pt: 'Chapéu de couro', en: 'Leather hat', rar: 'c', preco: 3200 },
  { id: 'aspirador', pt: 'Aspirador-robô', en: 'Robot vacuum', rar: 'i', preco: 6500 },
  { id: 'caixao', pt: 'Caixão', en: 'Coffin', rar: 'i', preco: 6000 },
  { id: 'zabumba', pt: 'Zabumba', en: 'Zabumba drum', rar: 'c', preco: 3500 },
  { id: 'caldeirao', pt: 'Caldeirão', en: 'Cauldron', rar: 'i', preco: 7500 },
  { id: 'relogio', pt: 'Relógio de bolso', en: 'Pocket watch', rar: 'i', preco: 7000 },
  { id: 'escudo', pt: 'Escudo de bronze', en: 'Bronze shield', rar: 'i', preco: 8000 },
  { id: 'labirinto', pt: 'Labirinto de pedra', en: 'Stone maze', rar: 'i', preco: 8000 },
  { id: 'ninho_cera', pt: 'Ninho de cera', en: 'Wax nest', rar: 'r', preco: 20000, plana: .8, pulo: 1.1, dpt: 'Pula mais alto e plana.', den: 'Jumps higher and glides.' },
  { id: 'concha', pt: 'Concha', en: 'Seashell', rar: 'i', preco: 8800 },
  { id: 'coluna', pt: 'Capitel de mármore', en: 'Marble capital', rar: 'i', preco: 9500 },
  { id: 'nuvem', pt: 'Nuvem de raio', en: 'Storm cloud', rar: 'i', preco: 10000 },
  { id: 'pneu_trator', pt: 'Pneu de trator', en: 'Tractor tyre', rar: 'r', preco: 17500, vidas: 1, dpt: 'Aguenta uma batida a mais.', den: 'Survives one more crash.' },
  { id: 'harpa', pt: 'Harpa', en: 'Harp', rar: 'h', dia: 1500, heroi: 1, ima: 9, comeca: 'dobro', dura: 1.6, rasto: 'pena', dpt: 'A música puxa as moedas de longe, e ela já sai valendo o dobro.', den: 'Its music pulls in far coins, and it starts with double coins.' },
  { id: 'tacho', pt: 'Tacho', en: 'Copper pot', rar: 'h', dia: 1500, heroi: 1, vidas: 1, comeca: 'turbo', rasto: 'fogo', dpt: 'Sai pegando fogo e aguenta uma batida a mais.', den: 'Starts on fire and survives one more crash.' },
  { id: 'jangada', pt: 'Jangada da temporada', en: 'Season raft', rar: 'l', passe: 1, ima: 5, comeca: 'dobro', dpt: 'Puxa moeda e já sai valendo o dobro. Vem no Passe Lendário.', den: 'Pulls coins and starts with double coins. Comes with the Legendary Pass.' },
];
// Passe da temporada: as missões já valem moedas para todo mundo. Quem tiver o passe ganha também a segunda coluna (bloqueado até existir pagamento).
export const PASSE = { missoes: [
  { id: 'moedas1', de: 'moedas', n: 100, da: 150, pt: 'Pegar 100 moedas', en: 'Take 100 coins' },
  { id: 'vaos', de: 'vaos', n: 10, da: 200, pt: 'Atravessar 10 portas', en: 'Go through 10 doors' },
  { id: 'imas', de: 'imas', n: 5, da: 200, pt: 'Pegar 5 ímãs', en: 'Pick up 5 magnets' },
  { id: 'raspao', de: 'raspoes', n: 50, da: 400, pt: 'Passar raspando 50 vezes', en: 'Shave past 50 times' },
  { id: 'fases', de: 'fases', n: 3, da: 500, pt: 'Terminar 3 fases diferentes', en: 'Finish 3 different stages' },
  { id: 'limpa', de: 'limpas', n: 1, da: 500, pt: 'Terminar uma fase sem bater', en: 'Finish a stage without a crash' },
  { id: 'moedas2', de: 'moedas', n: 1000, da: 700, pt: 'Pegar 1.000 moedas', en: 'Take 1,000 coins' },
  { id: 'todas', de: 'fases', n: 24, da: 6000, pt: 'Terminar todas as fases', en: 'Finish every stage' },
] };
// Dois passes por temporada. heroi: a pessoa escolhe qual dos conjuntos quer
export const PASSES = [
  { id: 'passe', rar: 'l', real: 'R$ 19,90', moedas: 5000, dia: 0, itens: ['lourdinha', 'jangada', 'sucateira', 'pneu_trator'], pt: 'Passe Lendário', en: 'Legendary Pass', dpt: 'Conjunto lendário da Lourdinha, conjunto raro da Sucateira e 5.000 moedas.', den: 'Lourdes’ legendary set, the Scrapper’s rare set and 5,000 coins.' },
  { id: 'passe_heroi', rar: 'h', real: 'R$ 39,90', moedas: 10000, dia: 150, escolhe: [['anjinho', 'harpa'], ['diabinho', 'tacho']], pt: 'Passe Herói', en: 'Hero Pass', dpt: 'Um conjunto de herói à sua escolha, 10.000 moedas e 150 diamantes.', den: 'A hero set of your choice, 10,000 coins and 150 diamonds.' },
];
// emblemas: do mais simples ao que só vem no passe ou no baú
export const RAR = { c: { pt: 'Comum', en: 'Common', cor: '#a9b4c8', n: 0 }, i: { pt: 'Incomum', en: 'Uncommon', cor: '#5fd68a', n: 1 }, r: { pt: 'Raro', en: 'Rare', cor: '#4db4ff', n: 2 }, l: { pt: 'Lendário', en: 'Legendary', cor: '#ffc02e', n: 3 }, h: { pt: 'Herói', en: 'Hero', cor: '#ff4f6d', n: 4 } };
// Na pista só existe o ímã. Turbo e moeda em dobro são de alguns personagens e escorregadores. Escudo não existe mais: era quase uma vida.
export const PODERES = { ima: { pt: 'Ímã', en: 'Magnet', t: 9, cor: '#ff6a6a' }, turbo: { pt: 'Turbo', en: 'Boost', t: 4, cor: '#6ff0ff' }, dobro: { pt: 'Moeda em dobro', en: 'Double coins', t: 11, cor: '#d9b8ff' }, calma: { pt: 'Tempo lento', en: 'Slow time', t: 6, cor: '#c8b4ff' }, vida: { pt: 'Mais uma vida', en: 'Extra life', t: 0, cor: '#ff7a8a' } };
// Régua: uma descida rende perto de 450 moedas, e 1.000 moedas valem 10 diamantes. Comum: um dia de jogo. Raro: uma ou duas semanas. Lendário: meses, ou diamante comprado. Herói: diamante comprado, passe ou baú.
// Pacotes vendidos. so: aparece uma vez na vida, na condição de quando
export const PACOTES = [
  { id: 'novato', moedas: 25000, dia: 30, real: 'R$ 5,90', so: 1, pt: 'Boas-vindas', en: 'Welcome pack' },
  { id: 'fase10', moedas: 20000, dia: 300, real: 'R$ 14,90', so: 1, pt: 'Pacote da fase 10', en: 'Stage 10 pack' },
  { id: 'moedas500', moedas: 20000, real: 'R$ 9,90' }, { id: 'moedas1500', moedas: 45000, real: 'R$ 19,90' }, { id: 'moedas4000', moedas: 100000, real: 'R$ 39,90' },
  { id: 'dimas300', dia: 300, real: 'R$ 19,90' }, { id: 'dimas1000', dia: 1000, real: 'R$ 54,90' },
];
// Conjuntos: usar a bacia que combina com o personagem dá 1 moeda a mais a cada 5.
export const CONJUNTOS = [
  ['crianca', 'bacia', 'Quintal', 'Backyard'], ['lourdinha', 'jangada', 'Temporada', 'Season'], ['vo', 'banheira', 'Banho da vó', 'Grandma’s bath'], ['gato', 'papelao', 'Gato na caixa', 'Cat in a box'], ['surfista', 'prancha', 'Maré alta', 'High tide'], ['mergulhador', 'boia', 'Mergulho', 'Dive'], ['pescador', 'balaio', 'Pescaria', 'Fishing trip'],
  ['esqueleto', 'caixao', 'Meia-noite', 'Midnight'], ['bailarina', 'caixinha', 'Caixinha de música', 'Music box'], ['astronauta', 'foguete', 'Lançamento', 'Lift-off'], ['robo', 'aspirador', 'Faxina', 'Cleaning day'], ['et', 'disco', 'Visita', 'Visitor'], ['dino', 'ovo', 'Ninho', 'Nest'], ['vaqueiro', 'chapeu', 'Vaquejada', 'Rodeo'], ['dragao', 'caldeirao', 'Fogo baixo', 'Low heat'],
  ['relojoeiro', 'relogio', 'Hora certa', 'Right on time'], ['rezadeira', 'lanterna', 'Luz da noite', 'Night light'], ['equilibrista', 'tapete', 'Circo', 'Circus'], ['sanfoneiro', 'zabumba', 'Forró', 'Forró'], ['zabumbeira', 'zabumba', 'Forró', 'Forró'], ['trianguleiro', 'zabumba', 'Forró', 'Forró'],
  ['sucateira', 'pneu_trator', 'Ferro-velho', 'Scrapyard'],
  ['anjinho', 'harpa', 'Paraíso', 'Paradise'], ['diabinho', 'tacho', 'Fogo baixo', 'Low heat'],
  ['medusa', 'escudo', 'Medusa', 'Medusa'], ['minotauro', 'labirinto', 'Labirinto', 'Labyrinth'], ['icaro', 'ninho_cera', 'Perto do sol', 'Near the sun'], ['netuno', 'concha', 'Sete mares', 'Seven seas'], ['atena', 'coluna', 'Partenon', 'Parthenon'], ['zeusinho', 'nuvem', 'Olimpo', 'Olympus'],
].map(([p, e, pt, en]) => ({ p, e, pt, en }));
