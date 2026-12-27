// Como cada lugar acaba e como se entra nele. Nomes sem prefixo: jogo.js põe rampa_, plat_, vidro_, moldura_ e tampa_.
// rampa: a do FIM deste lugar. plat: a de subir. vidro: o que se quebra na pista. '' = não combina com o lugar.
// entra: 'chao' | 'vidro' | 'parede' | 'buraco'. par: qual moldura e tampa (só vidro e parede).
// cores: cacos da passagem, ou do vidro da pista quando não há passagem. coresV: sempre as do vidro da pista.
import { MUNDOS } from './mundos.js';
const CORES = { janela: ['#a8e4f0', '#f4ffff', '#f4ead6', '#7cc8dc'], aquario: ['#5ac8f0', '#c8f6ff', '#1f8fc4', '#ffffff'], vitrine: ['#8ff0e4', '#d8fffa', '#5cd8d4', '#ffffff'], piramide: ['#d8b070', '#c89c5c', '#e4c084', '#14507c'], catedral: ['#ff3a4c', '#2c7cff', '#ffc02c', '#2cc47c', '#8a4aff'], tijolo: ['#c86a48', '#a84c30', '#e08c60', '#f0e4d0'], gelo: ['#e8faff', '#a8dcf6', '#6cbce8', '#ffffff'], madeira: ['#b06238', '#9c5530', '#c0723f', '#f4e4c4'], nave: ['#8c98bc', '#6c769c', '#dfe6f4', '#ffc81c'], pele: ['#ff9cac', '#c8385c', '#ffc4b4', '#e8647c'], papel: ['#ff6c84', '#fff4e0', '#2c9cd0', '#ffc93c', '#3cb8b0'], basalto: ['#46363e', '#33262e', '#584450', '#ff5a10'], cristal: ['#d8a0ff', '#b884ff', '#f8e8ff'] };
const E = (rampa, plat, vidro, entra, par = '') => { const coresV = CORES[{ gelo: 'gelo', cristal: 'cristal' }[vidro] || 'vitrine']; return { rampa, plat, vidro, entra, par, cores: CORES[par] || coresV, coresV }; };
export const ESTILO = {
  // fortaleza
  beiramar: E('madeira', 'toldo', 'pista', 'chao'),
  jangadas: E('madeira', 'tronco', '', 'parede', 'madeira'),
  voo_orla: E('madeira', 'nuvem', '', 'chao'),
  avenida: E('rua', 'onibus', 'pista', 'buraco'),
  shopping: E('neon', 'gondola', 'pista', 'vidro', 'vitrine'),
  varjota: E('rua', 'telhado', 'pista', 'parede', 'tijolo'),
  // sertao
  estrada_sertao: E('madeira', 'tronco', '', 'chao'),
  feira_cidade: E('madeira', 'toldo', '', 'buraco'),
  casa_farinha: E('madeira', 'telhado', '', 'parede', 'madeira'),
  arraial: E('madeira', 'toldo', '', 'vidro', 'catedral'),
  ceu_baloes: E('madeira', 'nuvem', '', 'chao'),
  // mercado
  estacionamento: E('rua', 'conteiner', 'pista', 'chao'),
  supermercado: E('neon', 'gondola', 'pista', 'vidro', 'vitrine'),
  hortifruti: E('madeira', 'gondola', 'pista', 'chao'),
  congelados: E('gelo', 'gelo', 'gelo', 'parede', 'gelo'),
  esteira: E('neon', 'gondola', 'pista', 'buraco'),
  circo_rua: E('madeira', 'toldo', '', 'parede', 'papel'), circo_picadeiro: E('madeira', 'toldo', '', 'parede', 'papel'), rel_corda: E('ouro', 'metal', 'pista', 'chao'), rel_pendulo: E('madeira', 'tronco', '', 'parede', 'madeira'), rel_mola: E('neon', 'metal', '', 'buraco'), rel_areia: E('pedra', 'pedra', '', 'chao'), rel_mostrador: E('ouro', 'metal', '', 'vidro', 'catedral'), fur_sitio: E('madeira', 'tronco', '', 'chao'), fur_rua: E('rua', 'telhado', '', 'chao'), voo_furacao: E('rua', 'conteiner', '', 'chao'), fur_funil: E('rua', 'conteiner', '', 'buraco'), fur_olho: E('madeira', 'telhado', '', 'chao'), cod_tela: E('neon', 'metal', 'pista', 'chao'), cod_placa: E('neon', 'conteiner', '', 'parede', 'nave'), cod_cabo: E('neon', 'metal', '', 'buraco'), cod_lixeira: E('neon', 'metal', '', 'chao'), cod_azul: E('neon', 'metal', '', 'parede', 'nave'), circo_globo: E('neon', 'metal', '', 'parede', 'nave'), circo_corda: E('madeira', 'palco', '', 'parede', 'catedral'), circo_final: E('madeira', 'toldo', '', 'parede', 'papel'),
  tel_casario: E('rua', 'telhado', '', 'parede', 'tijolo'), tel_laje: E('rua', 'telhado', '', 'parede', 'janela'), tel_zinco: E('neon', 'conteiner', '', 'parede', 'nave'), tel_manha: E('rua', 'telhado', '', 'parede', 'janela'),
  // parque
  parque_entrada: E('madeira', 'toldo', 'pista', 'parede', 'papel'),
  russa: E('neon', 'metal', '', 'chao'),
  trem_fantasma: E('neon', 'telhado', '', 'parede', 'madeira'),
  bolinhas: E('brinquedo', 'toldo', 'pista', 'buraco'),
  roda: E('neon', 'toldo', 'pista', 'vidro', 'janela'),
  // terra
  floresta: E('madeira', 'tronco', '', 'chao'),
  caverna: E('pedra', 'pedra', 'cristal', 'buraco'),
  neve: E('gelo', 'gelo', 'gelo', 'vidro', 'gelo'),
  nuvens: E('gelo', 'nuvem', '', 'chao'),
  deserto: E('pedra', 'pedra', '', 'parede', 'piramide'),
  estrada: E('rua', 'conteiner', '', 'chao'),
  // mar
  praia: E('madeira', 'toldo', '', 'chao'),
  mar: E('pedra', 'coral', 'pista', 'vidro', 'aquario'),
  voo_raia: E('madeira', 'coral', '', 'chao'),
  naufragio: E('madeira', 'coral', '', 'parede', 'madeira'),
  abismo: E('viva', 'coral', 'cristal', 'buraco'),
  baleia: E('viva', 'osso', '', 'chao'),
  // jardim
  gramado: E('viva', 'tronco', '', 'parede', 'madeira'),
  voo_jardim: E('viva', 'tronco', '', 'chao'),
  flor: E('viva', 'tronco', 'pista', 'vidro', 'janela'),
  formigueiro: E('pedra', 'tronco', '', 'buraco'),
  teia: E('madeira', 'tronco', 'cristal', 'chao'),
  maca: E('viva', 'tronco', '', 'buraco'),
  // quarto
  mesa_desenho: E('brinquedo', 'livro', 'pista', 'vidro', 'janela'),
  chao_quarto: E('brinquedo', 'livro', '', 'buraco'),
  debaixo_cama: E('brinquedo', 'livro', '', 'parede', 'papel'),
  cabana_lencol: E('brinquedo', 'livro', '', 'chao'),
  cama_noite: E('brinquedo', 'livro', '', 'chao'),
  // banda
  piano: E('neon', 'palco', 'pista', 'chao'),
  violao: E('madeira', 'palco', 'pista', 'vidro', 'janela'),
  bateria: E('neon', 'palco', '', 'parede', 'madeira'),
  vinil: E('neon', 'palco', '', 'chao'),
  caixasom: E('neon', 'palco', '', 'buraco'),
  // corpo
  cabelo: E('viva', 'osso', '', 'chao'),
  pele: E('viva', 'osso', '', 'parede', 'pele'),
  garganta: E('viva', 'osso', '', 'buraco'),
  estomago: E('viva', 'osso', '', 'chao'),
  bacteria: E('viva', 'osso', '', 'buraco'),
  arteria: E('viva', 'osso', '', 'chao'),
  // olimpo
  porto_grego: E('pedra', 'pedra', '', 'chao'),
  labirinto: E('pedra', 'pedra', '', 'parede', 'tijolo'),
  ponte_mosaico: E('ouro', 'pedra', '', 'chao'),
  estige: E('pedra', 'osso', 'cristal', 'buraco'),
  forja: E('lava', 'pedra', '', 'parede', 'basalto'),
  escadaria: E('ouro', 'pedra', '', 'vidro', 'catedral'),
  // nordica
  nord_fiorde: E('madeira', 'tronco', 'gelo', 'chao'),
  nord_floresta: E('madeira', 'tronco', '', 'chao'),
  nord_forja: E('lava', 'pedra', '', 'parede', 'basalto'),
  nord_gelo: E('gelo', 'gelo', 'gelo', 'vidro', 'gelo'),
  nord_ponte: E('neon', 'gelo', 'cristal', 'buraco'),
  nord_valhala: E('ouro', 'tronco', '', 'parede', 'madeira'),
  // egito
  egito_nilo: E('madeira', 'tronco', '', 'chao'),
  egito_esfinges: E('pedra', 'pedra', '', 'chao'),
  egito_piramide: E('pedra', 'pedra', '', 'parede', 'piramide'),
  egito_tesouro: E('ouro', 'pedra', 'cristal', 'buraco'),
  egito_duat: E('neon', 'pedra', 'cristal', 'vidro', 'catedral'),
  egito_sol: E('ouro', 'pedra', '', 'chao'),
  // biblia
  bib_jardim: E('viva', 'tronco', '', 'chao'),
  bib_arca: E('madeira', 'tronco', '', 'parede', 'madeira'),
  bib_torre: E('pedra', 'pedra', '', 'chao'),
  bib_mar: E('pedra', 'coral', '', 'buraco'),
  bib_deserto: E('pedra', 'pedra', '', 'parede', 'piramide'),
  bib_estrela: E('madeira', 'telhado', '', 'vidro', 'catedral'),
  // mosteiro
  most_montanha: E('pedra', 'telhado', '', 'chao'),
  most_claustro: E('pedra', 'telhado', '', 'parede', 'tijolo'),
  most_livros: E('madeira', 'livro', 'pista', 'chao'),
  most_velas: E('pedra', 'livro', 'pista', 'vidro', 'catedral'),
  most_cripta: E('pedra', 'pedra', 'cristal', 'buraco'),
  most_sinos: E('pedra', 'telhado', '', 'parede', 'tijolo'),
  // ruinas
  trilhos_ceu: E('rua', 'metal', 'pista', 'chao'),
  avenida_mato: E('rua', 'onibus', 'pista', 'chao'),
  shopping_alagado: E('rua', 'gondola', 'pista', 'vidro', 'vitrine'),
  usina: E('neon', 'conteiner', '', 'parede', 'nave'),
  praia_vermelha: E('madeira', 'conteiner', '', 'buraco'),
  parque_ruina: E('rua', 'toldo', 'pista', 'chao'),
  // universo
  lua: E('neon', 'metal', 'cristal', 'chao'),
  marte: E('pedra', 'metal', '', 'parede', 'nave'),
  voo_cometa: E('neon', 'metal', '', 'chao'),
  anel: E('gelo', 'metal', 'gelo', 'vidro', 'gelo'),
  sol: E('lava', 'metal', '', 'buraco'),
  buraco: E('neon', 'metal', '', 'buraco'),
  // fim
  fim_cidade: E('rua', 'onibus', 'pista', 'chao'),
  fim_mar: E('rua', 'conteiner', 'pista', 'vidro', 'aquario'),
  fim_ceu: E('rua', 'pedra', '', 'chao'),
  fim_quarto: E('brinquedo', 'livro', '', 'parede', 'tijolo'),
  fim_avesso: E('rua', 'telhado', 'pista', 'chao'),
  fim_corpo: E('viva', 'osso', '', 'buraco'),
  fim_tudo: E('lava', 'telhado', '', 'chao'),
  // juizo
  juizo_lava: E('lava', 'osso', '', 'buraco'),
  juizo_gelo: E('gelo', 'gelo', 'gelo', 'parede', 'gelo'),
  juizo_escada: E('ouro', 'nuvem', '', 'chao'),
  juizo_vitral: E('ouro', 'pedra', 'pista', 'vidro', 'catedral'),
  juizo_portoes: E('ouro', 'nuvem', '', 'chao'),
  juizo_luz: E('ouro', 'nuvem', '', 'buraco'),
  // fora das fases
  voo_noite: E('neon', 'nuvem', '', 'chao'),
  voo_tempestade: E('gelo', 'nuvem', '', 'chao'),
};
// o avesso usa o mesmo do lugar de origem
for (const id in MUNDOS) if (!ESTILO[id] && id.endsWith('_inv')) ESTILO[id] = ESTILO[id.slice(0, -4)];
