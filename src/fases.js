// passagem entre cenários: 'flui' o lugar vira o outro enquanto se escorrega; 'vao' a pista acaba e é preciso pular; 'passaro' alguém carrega
export const FASES = [
  { id: 'fortaleza', pt: 'Fortaleza', en: 'Fortaleza', fpt: 'Da Beira-Mar à avenida.', fen: 'From the seafront to the avenue.', mundos: ['beiramar', 'jangadas', 'varjota', 'shopping', 'avenida'], pass: ['vao', 'flui', 'flui', 'flui'] },
  { id: 'terra', pt: 'Planeta Terra', en: 'Planet Earth', fpt: 'Da floresta à neve, passando pelo teto.', fen: 'From forest to snow, by way of the ceiling.', mundos: ['floresta', 'caverna', 'deserto', 'estrada', 'neve'], pass: ['flui', 'flui', 'vao', 'passaro'] },
  { id: 'mar', pt: 'Fundo do mar', en: 'Bottom of the sea', fpt: 'Da areia até dentro da baleia.', fen: 'From the sand into the whale.', mundos: ['praia', 'mar', 'naufragio', 'abismo', 'baleia'], pass: ['flui', 'flui', 'vao', 'flui'] },
  { id: 'mercado', pt: 'Compras do mês', en: 'Grocery run', fpt: 'Do estacionamento ao caixa.', fen: 'From the car park to the checkout.', mundos: ['estacionamento', 'supermercado', 'hortifruti', 'congelados', 'esteira'], pass: ['flui', 'flui', 'flui', 'vao'] },
  { id: 'corpo', pt: 'Corpo humano', en: 'Human body', fpt: 'Do cabelo ao coração.', fen: 'From the hair to the heart.', mundos: ['cabelo', 'pele', 'garganta', 'estomago', 'bacteria', 'arteria'], pass: ['flui', 'vao', 'flui', 'flui', 'vao'] },
  { id: 'universo', pt: 'Universo', en: 'Universe', fpt: 'Do Sol ao buraco negro.', fen: 'From the Sun to the black hole.', mundos: ['sol', 'lua', 'marte', 'anel', 'buraco'], pass: ['vao', 'vao', 'vao', 'flui'] },
  { id: 'banda', pt: 'A banda', en: 'The band', fpt: 'Passe por dentro da música.', fen: 'Go right through the song.', mundos: ['piano', 'violao', 'bateria', 'vinil', 'caixasom'], pass: ['vao', 'vao', 'vao', 'flui'] },
  { id: 'avesso', pt: 'Avesso', en: 'Inside out', fpt: 'Tudo o que você já viu, pelo teto.', fen: 'Everything you have seen, from the ceiling.', mundos: ['avenida_inv', 'varjota_inv', 'floresta_inv', 'supermercado_inv', 'lua_inv', 'buraco'], pass: ['vao', 'flui', 'vao', 'vao', 'vao'] },
];
