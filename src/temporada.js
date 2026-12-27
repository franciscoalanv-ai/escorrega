// A temporada manda na abertura, na fase aberta para todo mundo, na trilha e nos prêmios. Trocar de temporada é trocar este arquivo.
export const TEMPORADA = {
  id: 't1', n: 1, fim: '2027-01-20', fase: 'juizo', trilha: 'abertura', pt: 'Anjos e Demônios', en: 'Angels and Demons',
  // cada lado: quem é, em que bacia desce, o que recolhe e em que ordem percorre a fase
  lados: [
    { id: 'anjo', pers: 'anjinho', esc: 'harpa', alma: 'pena', trilha: 'ceu', pt: 'Anjinho', en: 'Little angel', botao: { pt: 'Céu', en: 'Heaven' }, almas: { pt: 'penas', en: 'feathers' }, dpt: 'Sobe do fogo até a luz.', den: 'Climbs from the fire to the light.', volta: false },
    { id: 'demo', pers: 'diabinho', esc: 'tacho', alma: 'brasa', trilha: 'inferno', pt: 'Diabinho', en: 'Little devil', botao: { pt: 'Inferno', en: 'Hell' }, almas: { pt: 'brasas', en: 'embers' }, dpt: 'Despenca da luz até o fogo.', den: 'Plunges from the light into the fire.', volta: true },
  ],
  // prêmios pelo que você recolheu, na ordem. m: moedas. d: diamantes. l: item do seu lado. o: item do outro lado. Herói não entra aqui: só passe e baú
  premios: [{ n: 15, m: 800 }, { n: 40, d: 3 }, { n: 80, m: 2500 }, { n: 130, d: 6 }, { n: 180, m: 5000 }, { n: 240, d: 12 }],
};
export const diasFim = (h = new Date()) => { const [a, m, d] = TEMPORADA.fim.split('-').map(Number); return Math.round((new Date(a, m - 1, d) - new Date(h.getFullYear(), h.getMonth(), h.getDate())) / 864e5); };
