// A temporada manda na abertura, na fase aberta para todo mundo, na trilha e nos prêmios. Trocar de temporada é trocar este arquivo.
export const TEMPORADA = {
  id: 't1', n: 1, fim: '2027-01-20', fase: 'juizo', trilha: 'abertura', pt: 'Anjos e Demônios', en: 'Angels and Demons',
  // cada lado: quem é, em que bacia desce, o que recolhe e em que ordem percorre a fase
  lados: [
    { id: 'anjo', pers: 'anjinho', esc: 'harpa', alma: 'pena', trilha: 'ceu', pt: 'Anjinho', en: 'Little angel', botao: { pt: 'Céu', en: 'Heaven' }, almas: { pt: 'penas', en: 'feathers' }, dpt: 'Sobe do fogo até a luz.', den: 'Climbs from the fire to the light.', volta: false },
    { id: 'demo', pers: 'diabinho', esc: 'tacho', alma: 'brasa', trilha: 'inferno', pt: 'Diabinho', en: 'Little devil', botao: { pt: 'Inferno', en: 'Hell' }, almas: { pt: 'brasas', en: 'embers' }, dpt: 'Despenca da luz até o fogo.', den: 'Plunges from the light into the fire.', volta: true },
  ],
  // prêmios pelo que você recolheu, na ordem. m: moedas. l: item do seu lado. o: item do outro lado
  premios: [{ n: 15, m: 300 }, { n: 40, l: 'esc' }, { n: 80, l: 'pers' }, { n: 130, m: 1000 }, { n: 180, o: 'esc' }, { n: 240, o: 'pers' }],
};
export const diasFim = (h = new Date()) => { const [a, m, d] = TEMPORADA.fim.split('-').map(Number); return Math.round((new Date(a, m - 1, d) - new Date(h.getFullYear(), h.getMonth(), h.getDate())) / 864e5); };
