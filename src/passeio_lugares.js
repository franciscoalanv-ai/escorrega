// Que acontecimentos cada lugar pode ter. Os do avesso (_inv) usam a lista do original.
const L = {
  beiramar: 'aviao pipas gaivotas helicoptero', jangadas: 'jubarte jangadas navio golfinhos', voo_orla: 'aviao jangadas jubarte araras', varjota: 'helicoptero trem carros', shopping: 'baloes papel', avenida: 'trem carros helicoptero urubus',
  floresta: 'macaco onca araras borboletas', caverna: 'morcegos fantasmas', deserto: 'camelos urubus meteoros', estrada: 'cavalos balao aviao urubus', nuvens: 'balao gaivotas aviao pegaso', neve: 'alce pinguins corvos',
  praia: 'jubarte aviao golfinhos pipas', mar: 'azul cardume polvo', voo_noite: 'fogos balao corvos disco', voo_tempestade: 'corvos dragao helicoptero', voo_raia: 'cardume azul polvo', naufragio: 'polvo azul cardume', abismo: 'azul polvo cardume', baleia: 'cardume comida',
  estacionamento: 'baloes carros trem', supermercado: 'comida baloes mao', hortifruti: 'comida borboletas baloes', congelados: 'pinguins comida', esteira: 'mao comida baloes',
  cabelo: 'pente borboletas mao', pele: 'celula abelha mao', garganta: 'comida globulo', estomago: 'comida celula globulo', bacteria: 'celula globulo', arteria: 'globulo celula',
  piano: 'plateia notas', violao: 'notas plateia fogos', bateria: 'baquetas plateia', vinil: 'plateia notas baquetas', caixasom: 'notas papel',
  parque_entrada: 'russa baloes fogos', russa: 'russa fogos baloes', trem_fantasma: 'fantasmas morcegos', bolinhas: 'baloes mao', roda: 'fogos russa baloes',
  gramado: 'abelha gato borboletas', voo_jardim: 'borboletas abelha', flor: 'abelha borboletas', formigueiro: 'formigas lagarta', teia: 'borboletas gato abelha', maca: 'lagarta formigas',
  mesa_desenho: 'papel mao gato', chao_quarto: 'mao gato papel', debaixo_cama: 'gato fantasmas', cabana_lencol: 'papel notas', cama_noite: 'gato mao papel disco',
  estrada_sertao: 'cavalos urubus galinhas', feira_cidade: 'pipas galinhas baloes', casa_farinha: 'galinhas borboletas', arraial: 'fogos baloes galinhas', ceu_baloes: 'fogos balao cometas',
  porto_grego: 'golfinhos icaro gaivotas', labirinto: 'minotauro morcegos', ponte_mosaico: 'icaro pegaso torre', estige: 'caronte fantasmas morcegos', forja: 'martelo morcegos', escadaria: 'pegaso icaro anjos',
  trilhos_ceu: 'trem predio urubus', avenida_mato: 'predio robo onca', shopping_alagado: 'cardume polvo', usina: 'robo helicoptero predio', praia_vermelha: 'robo jubarte urubus', parque_ruina: 'russa predio corvos',
  juizo_lava: 'demonio meteoros dragao', juizo_gelo: 'demonio fantasmas', juizo_escada: 'anjos corvos sino', juizo_vitral: 'anjos pomba monges', juizo_portoes: 'anjos pomba pegaso', juizo_luz: 'pomba anjos',
  nord_fiorde: 'drakkar jubarte gaivotas', nord_floresta: 'alce corvos dragao', nord_forja: 'martelo machados', nord_gelo: 'dragao alce pinguins', nord_ponte: 'dragao cometas pegaso', nord_valhala: 'machados corvos',
  bib_jardim: 'araras elefantes borboletas pomba', bib_arca: 'elefantes pomba galinhas', bib_torre: 'torre camelos urubus', bib_mar: 'jubarte cardume azul', bib_deserto: 'camelos urubus', bib_estrela: 'camelos meteoros anjos',
  most_montanha: 'sino corvos monges', most_claustro: 'monges borboletas pomba', most_livros: 'livros monges', most_velas: 'monges morcegos', most_cripta: 'fantasmas monges morcegos', most_sinos: 'sino pomba gaivotas',
  egito_nilo: 'barca gaivotas urubus', egito_esfinges: 'escaravelhos barca mumia', egito_piramide: 'mumia escaravelhos morcegos', egito_tesouro: 'mumia escaravelhos', egito_duat: 'barca fantasmas', egito_sol: 'barca escaravelhos',
  sol: 'erupcao cometas', lua: 'disco asteroide satelite cometas planeta', marte: 'planeta disco meteoros satelite', voo_cometa: 'cometas planeta asteroide estrela satelite', anel: 'asteroide cometas estrela disco', buraco: 'estrela',
  fim_cidade: 'torre meteoros predio', fim_mar: 'polvo azul', fim_ceu: 'demonio meteoros dragao', fim_quarto: 'mao gato', fim_avesso: 'predio meteoros', fim_corpo: 'globulo celula', fim_tudo: 'meteoros torre demonio',
};
export const LUGARES = Object.fromEntries(Object.entries(L).map(([k, v]) => [k, v.split(' ')]));
for (const k of ['avenida', 'varjota', 'floresta', 'caverna', 'supermercado', 'lua']) LUGARES[k + '_inv'] = LUGARES[k];
