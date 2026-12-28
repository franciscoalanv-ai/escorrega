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
  { id: 'dragao', pt: 'Dragão', en: 'Dragon', rar: 'l', dia: 900, brasa: 30, dpt: 'A cada 30 moedas ele cospe fogo: 3 segundos correndo e queimando tudo na frente.', den: 'Every 30 coins he breathes fire: 3 seconds running and burning everything ahead.' },
  { id: 'sanfoneiro', pt: 'Sanfoneiro', en: 'Accordion player', rar: 'i', preco: 6000 },
  { id: 'zabumbeira', pt: 'Zabumbeira', en: 'Drummer', rar: 'i', preco: 6000 },
  { id: 'trianguleiro', pt: 'Trianguleiro', en: 'Triangle player', rar: 'i', preco: 6000 },
  { id: 'equilibrista', pt: 'Biu Equilibrista', en: 'Biu the acrobat', rar: 'r', preco: 25000, raspaT: 3, dpt: 'Três raspões seguidos dão 3 segundos de velocidade e escudo.', den: 'Three close shaves in a row give 3 seconds of speed and shield.' },
  { id: 'rezadeira', pt: 'Dona Zefa', en: 'Dona Zefa', rar: 'l', dia: 400, vidas: 2, cura: 1, dpt: 'Começa com 5 vidas, e cada lugar novo cura duas batidas.', den: 'Starts with 5 lives, and each new place heals two crashes.' },
  { id: 'relojoeiro', pt: 'Seu Tempo', en: 'Mr. Time', rar: 'l', dia: 700, reflexo: 5, dpt: 'Quando você vai bater, o tempo quase para e dá para desviar. Volta a valer em 5 segundos.', den: 'When you are about to crash, time almost stops so you can dodge. Ready again in 5 seconds.' },
  { id: 'medusa', pt: 'Medusa', en: 'Medusa', rar: 'r', preco: 15000, raio: 13, dpt: 'A cada 13 segundos ela olha para a frente: o que estiver ali vira pedra e se desfaz.', den: 'Every 13 seconds she looks ahead: whatever is there turns to stone and crumbles.' },
  { id: 'minotauro', pt: 'Minotauro', en: 'Minotaur', rar: 'r', preco: 16500, investe: 15, dpt: 'A cada 15 segundos ele investe: 3 segundos correndo e quebrando tudo.', den: 'Every 15 seconds he charges: 3 seconds running through everything.' },
  { id: 'icaro', pt: 'Ícaro', en: 'Icarus', rar: 'r', preco: 20000, duplo: 1, dpt: 'Pula de novo no ar.', den: 'Jumps again in mid-air.' },
  { id: 'netuno', pt: 'Netuno', en: 'Neptune', rar: 'r', preco: 22000, ima: 8, dpt: 'As moedas da pista inteira vêm até ele, o tempo todo.', den: 'Coins from the whole track come to him, all the time.' },
  { id: 'atena', pt: 'Atena', en: 'Athena', rar: 'l', dia: 500, bolha: 14, dpt: 'A cada 14 segundos nasce um escudo em volta dela que segura uma batida.', den: 'Every 14 seconds a shield grows around her and takes one crash.' },
  { id: 'zeusinho', pt: 'Zeusinho', en: 'Little Zeus', rar: 'l', dia: 600, raio: 7, dpt: 'A cada 7 segundos ele solta um raio que limpa a pista na frente.', den: 'Every 7 seconds he throws a bolt that clears the track ahead.' },
  { id: 'sucateira', pt: 'Sucateira', en: 'Scrapper', rar: 'r', preco: 18000, conserta: 40, dpt: 'A cada 40 moedas ela conserta uma batida.', den: 'Every 40 coins she mends one crash.' },
  { id: 'anjinho', pt: 'Anjinho', en: 'Little angel', rar: 'h', dia: 1500, heroi: 1, duplo: 1, plana: .55, renasce: 3, rasto: 'pena', dpt: 'Pula duas vezes e plana de asa aberta. Uma vez por descida, quando as vidas acabam, ele volta com 3.', den: 'Jumps twice and glides on open wings. Once per run, when the lives are gone, he comes back with 3.' },
  { id: 'diabinho', pt: 'Diabinho', en: 'Little devil', rar: 'h', dia: 1500, heroi: 1, brasa: 20, rasto: 'fogo', dpt: 'A cada 20 moedas ele pega fogo: 3 segundos correndo e queimando tudo na frente.', den: 'Every 20 coins he catches fire: 3 seconds running and burning everything ahead.' },
  { id: 'lourdinha', pt: 'Lourdinha', en: 'Little Lourdes', rar: 'l', passe: 1, vidas: 1, raspaT: 3, dpt: 'A vó aos oito anos. Uma vida a mais, e três raspões seguidos dão velocidade e escudo. Vem no Passe Lendário.', den: 'Grandma at eight. One more life, and three close shaves in a row give speed and shield. Comes with the Legendary Pass.' },
];
// a mesma escada dos personagens
export const ESCORREGADORES = [
  { id: 'bacia', pt: 'Bacia da vó', en: 'Grandma’s basin', rar: 'c', preco: 0, dpt: 'Foi com ela que tudo começou.', den: 'It all started with this one.' },
  { id: 'boia', pt: 'Boia de pneu', en: 'Inner tube', rar: 'c', preco: 2500 },
  { id: 'papelao', pt: 'Caixa de papelão', en: 'Cardboard box', rar: 'c', preco: 2500 },
  { id: 'prancha', pt: 'Prancha', en: 'Surfboard', rar: 'i', preco: 6000 },
  { id: 'lanterna', pt: 'Bacia lanterna', en: 'Lantern basin', rar: 'r', preco: 15000, luz: 1, ima: 5, dpt: 'Quando tudo apaga, ela ilumina a pista. E a luz puxa as moedas de perto.', den: 'When it all goes dark, it lights the track. And its light pulls in nearby coins.' },
  { id: 'carrinho', pt: 'Carrinho de mercado', en: 'Shopping cart', rar: 'r', preco: 16000, dura: 2, dpt: 'Ímã, velocidade e escudo duram o dobro.', den: 'Magnet, speed and shield last twice as long.' },
  { id: 'skate', pt: 'Skate', en: 'Skateboard', rar: 'r', preco: 18500, trilho: 1, comeca: 'turbo', dpt: 'Subiu no corrimão, ganhou 3 segundos de velocidade e escudo. E já sai no embalo.', den: 'Grab a rail and get 3 seconds of speed and shield. Starts with a boost too.' },
  { id: 'pizza', pt: 'Pizza', en: 'Pizza', rar: 'r', preco: 22000, dobro: 1, dpt: 'Toda moeda vale 2.', den: 'Every coin counts as 2.' },
  { id: 'disco', pt: 'Disco voador', en: 'Flying saucer', rar: 'l', dia: 600, duplo: 1, plana: .5, vidas: 1, dpt: 'Pula duas vezes, desce flutuando e tem uma vida a mais.', den: 'Jumps twice, floats down and has one more life.' },
  { id: 'foguete', pt: 'Foguete', en: 'Rocket', rar: 'l', dia: 800, investe: 12, comeca: 'turbo', vidas: 1, dpt: 'A cada 12 segundos o foguete acende: 3 segundos correndo e quebrando tudo. E uma vida a mais.', den: 'Every 12 seconds the rocket fires: 3 seconds running through everything. And one more life.' },
  { id: 'melancia', pt: 'Meia melancia', en: 'Half a watermelon', rar: 'c', preco: 2800 },
  { id: 'banheira', pt: 'Banheira', en: 'Bathtub', rar: 'c', preco: 4200 },
  { id: 'tapete', pt: 'Tapete voador', en: 'Flying carpet', rar: 'r', preco: 25000, plana: .42, dpt: 'Cai bem devagar: um pulo só passa por cima de muita coisa.', den: 'Comes down very slowly: one jump clears a lot.' },
  { id: 'dourada', pt: 'Bacia de ouro', en: 'Golden basin', rar: 'l', dia: 400, dobro: 1, mais: 1, dpt: 'Toda moeda vale 3.', den: 'Every coin counts as 3.' },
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
  { id: 'ninho_cera', pt: 'Ninho de cera', en: 'Wax nest', rar: 'r', preco: 20000, pulo: 1.55, dpt: 'Pula muito mais alto.', den: 'Jumps much higher.' },
  { id: 'concha', pt: 'Concha', en: 'Seashell', rar: 'i', preco: 8800 },
  { id: 'coluna', pt: 'Capitel de mármore', en: 'Marble capital', rar: 'i', preco: 9500 },
  { id: 'nuvem', pt: 'Nuvem de raio', en: 'Storm cloud', rar: 'i', preco: 10000 },
  { id: 'pneu_trator', pt: 'Pneu de trator', en: 'Tractor tyre', rar: 'r', preco: 17500, vidas: 2, dpt: 'Aguenta duas batidas a mais.', den: 'Survives two more crashes.' },
  { id: 'harpa', pt: 'Harpa', en: 'Harp', rar: 'h', dia: 1500, heroi: 1, ima: 14, dobro: 1, rasto: 'pena', dpt: 'A música traz todas as moedas até você, e cada uma vale 2.', den: 'Its music brings every coin to you, and each counts as 2.' },
  { id: 'tacho', pt: 'Tacho', en: 'Copper pot', rar: 'h', dia: 1500, heroi: 1, vidas: 1, lugarT: 1, comeca: 'turbo', rasto: 'fogo', dpt: 'Pega fogo em cada lugar novo: 4 segundos correndo e queimando tudo. E uma vida a mais.', den: 'Catches fire in each new place: 4 seconds burning through everything. And one more life.' },
  { id: 'jangada', pt: 'Jangada da temporada', en: 'Season raft', rar: 'l', passe: 1, ima: 14, vidas: 1, dpt: 'Todas as moedas vêm até ela, e tem uma vida a mais. Vem no Passe Lendário.', den: 'Every coin comes to it, and it has one more life. Comes with the Legendary Pass.' },
];
// Passe da temporada: as missões já valem moedas para todo mundo. Quem tiver o passe ganha também a segunda coluna (bloqueado até existir pagamento).
export const PASSE = { missoes: [
  { id: 'moedas1', de: 'moedas', n: 100, da: 150, pt: 'Pegar 100 moedas', en: 'Take 100 coins' },
  { id: 'vaos', de: 'vaos', n: 10, da: 200, pt: 'Atravessar 10 lugares', en: 'Cross 10 places' },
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
export const PODERES = { ima: { pt: 'Ímã', en: 'Magnet', t: 9, cor: '#ff6a6a' }, turbo: { pt: 'Velocidade e escudo', en: 'Speed and shield', t: 5, cor: '#6ff0ff' }, dobro: { pt: 'Moeda em dobro', en: 'Double coins', t: 11, cor: '#d9b8ff' }, calma: { pt: 'Tempo lento', en: 'Slow time', t: 6, cor: '#c8b4ff' }, vida: { pt: 'Mais uma vida', en: 'Extra life', t: 0, cor: '#ff7a8a' } };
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
