// Os voos (cada um numa montaria) e a última fase, feita dos pedaços de todas as outras.
export const mundosV = (W, M) => {
  const voo = (b, pt, en, o) => ({ ...M[b], k: 0, larg: 7, g: 20, alto: 15, teto: undefined, porta: undefined, cai: undefined, pt, en, ...o });
  const TEMP = ['#160a2e', '#6a1f3e', '#ff7a3a'], fim = (b, pt, en, o) => ({ ...M[b], pt, en, ceu: TEMP, luz: '#ffc9a0', po: '#ff9a5a', noite: 1, amb: 'fogo', porta: undefined, ...o });
  return {
    voo_orla: voo('beiramar', 'Voando sobre a orla', 'Flying over the seafront', { alto: 17, monta: 'arara', obst: [['pipa', 'anda'], ['balao_gas'], ['nuvem_bola'], ['nuvem_baixa', 'baixo'], ['balao_quente']], voa: ['gaivota', 'nuvem_bola'] }),
    voo_raia: voo('mar', 'Nas costas da raia', 'On the back of the ray', { alto: 12, g: 16, monta: 'raia', obst: [['peixe_listrado', 'anda'], ['mina_velha'], ['peixe', 'vem'], ['bote_quebrado'], ['peixe_listrado', 'anda']], voa: ['agua_viva', 'peixe', 'peixe_listrado'] }),
    voo_jardim: voo('gramado', 'De carona na libélula', 'Riding the dragonfly', { alto: 13, monta: 'libelula', obst: [['abelha', 'vem'], ['grao_polen'], ['mosca_fruta', 'anda'], ['gota_orvalho'], ['petala_caida', 'baixo'], ['dente_leao']], voa: ['borboleta', 'abelha'] }),
    voo_cometa: voo('anel', 'Montado no cometa', 'Riding the comet', { alto: 13, g: 17, monta: 'cometa', obst: [['asteroide_a'], ['satelite', 'anda'], ['asteroide_a', 'anda'], ['sonda', 'vem'], ['gelo_anel']], voa: ['asteroide_a', 'estrela_caida'] }),
    voo_noite: voo('nuvens', 'Voando de madrugada', 'Flying before dawn', { alto: 17, monta: 'arara', noite: 1, feat: 10, ceu: ['#060a26', '#23306c', '#7a6aa8'], luz: '#b8c4ff', po: '#cfd8ff' }),
    voo_tempestade: voo('nuvens', 'Dentro da tempestade', 'Inside the storm', { alto: 17, monta: 'arara', noite: 1, feat: 5, clima: 'chuva', amb: 'chuva', ceu: ['#0c1020', '#2c3650', '#6c7690'], luz: '#aab8d8', po: '#c8d4f0', obst: [['nuvem_raio'], ['nuvem_raio', 'anda'], ['aviaozinho', 'vem'], ['nuvem_baixa', 'baixo'], ['nuvem_raio']], deco: [['nuvem_torre', 7, 34, 17], ['nuvem_raio', 6, 26, 15]] }),
    fim_cidade: fim('avenida', 'O fim começa na avenida', 'The end starts on the avenue', { obst: [['onibus', 'vem'], ['carro', 'vem'], ['rocha_marte'], ['cavalete', 'baixo'], ['jipe_marte', 'anda'], ['bau']], cai: 'rocha_marte' }),
    fim_mar: fim('naufragio', 'O mar subiu para o céu', 'The sea rose to the sky', { obst: [['mina_velha'], ['carrinho_compra', 'anda'], ['ancora'], ['cone'], ['peixe_abissal', 'anda'], ['piano_nada']].slice(0, 5), cai: 'ancora' }),
    fim_ceu: voo('nuvens', 'Pedaços do mundo no ar', 'Pieces of the world in the air', { alto: 17, monta: 'pegaso', noite: 1, feat: 5, amb: 'fogo', ceu: TEMP, luz: '#ffc9a0', po: '#ff9a5a', obst: [['jangada', 'anda'], ['asteroide_a'], ['aviaozinho', 'vem'], ['carro', 'vem'], ['nuvem_baixa', 'baixo'], ['tambor'], ['nuvem_raio']], voa: ['asteroide_a', 'pipa'] }),
    fim_quarto: fim('chao_quarto', 'A casa da vó desabando', 'Grandma’s house falling apart', { cai: 'cubo_cai' }),
    fim_avesso: fim('varjota', 'A rua caiu para cima', 'The street fell upwards', { inv: 1, clima: '', obst: [['moto', 'vem'], ['cone'], ['bola_gigante', 'anda'], ['vaso_planta'], ['cavalete', 'baixo']], cai: 'vaso_planta' }),
    fim_corpo: fim('arteria', 'O coração do mundo', 'The heart of the world', { arcoCor: '#ff7a3a', obst: [['plaqueta', 'anda'], ['asteroide_a'], ['globulo_branco', 'anda'], ['abobora_acesa'], ['mina_velha']] }),
    fim_tudo: fim('beiramar', 'O último calçadão', 'The last seafront', { obst: [['carrinho_coco'], ['asteroide_a', 'anda'], ['onibus', 'vem'], ['fogueira_chao'], ['cavalete', 'baixo'], ['bola_gigante', 'anda']], cai: 'asteroide_a' }),
  };
};
export const FASE_FIM = { id: 'fim', pt: 'O fim do mundo', en: 'The end of the world', fpt: 'Tudo o que você atravessou está desabando.', fen: 'Everything you crossed is falling apart.', mundos: ['fim_cidade', 'fim_mar', 'fim_ceu', 'fim_quarto', 'fim_avesso', 'fim_corpo', 'fim_tudo'], jeito: { passo: 1, muro: .2, vem: 1, anda: 1, mais: 1 } };
