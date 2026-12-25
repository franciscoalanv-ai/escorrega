// Cada mundo é uma linha de dados. k = curvatura da pista (0 plana, + tubo, - planetoide).
export const TAM = 320;            // metros por mundo
export const VAO = [-24, 40];      // começo e fim do salto em volta da fronteira
export const MUNDOS = [
  { id: 'anel',     pt: 'No anel de um planeta',  en: 'On a planet’s ring',      k: 0,     larg: 6,  g: 20, relevo: 0,
    ceu: ['#04050d', '#151a3d', '#474a86'], luz: '#cdd6ff', po: '#dfe6ff', obst: 'asteroide', deco: 'gelo',   voa: 'pedra',    arco: 2.0, arcoCor: '#8f9be0', cor: ['#3a3350', '#a7b6ee', '#8088c0'] },
  { id: 'dunas',    pt: 'Na pele do planeta',     en: 'On the planet’s skin',    k: 0,     larg: 6.5,g: 22, relevo: 7,
    ceu: ['#4c2148', '#d4603f', '#ffc489'], luz: '#ffd9ae', po: '#ffd8a8', obst: 'rocha',     deco: 'mesa',   voa: 'balao',    arco: 1.6, arcoCor: '#8c3b34', cor: ['#5a2630', '#b4523c', '#e8825a'] },
  { id: 'mar',      pt: 'No fundo do mar',        en: 'At the bottom of the sea',k: .022,  larg: 6.5,g: 13, relevo: 4,
    ceu: ['#7fe3d6', '#12788f', '#07415c'], luz: '#bff5ee', po: '#d6fffa', obst: 'ourico',    deco: 'alga',   voa: 'medusa',   arco: 2.2, arcoCor: '#d8e6d8', cor: ['#22204a', '#1f8f6e', '#f29ac0'] },
  { id: 'fazenda',  pt: 'Na fazenda',             en: 'On the farm',             k: 0,     larg: 5.5,g: 22, relevo: 3,
    ceu: ['#4f7fb4', '#f0b184', '#ffe2ac'], luz: '#ffedc4', po: '#fff0c0', obst: 'feno',      deco: 'arvore', voa: 'lampiao',  arco: 9.0, arcoCor: '#6b4028', cor: ['#5b3d22', '#5d7a34', '#f06a4e'] },
  { id: 'planetoide',pt:'Num planeta pequeno',    en: 'On a very small planet',  k: -.034, larg: 6,  g: 12,relevo: 0,
    ceu: ['#0e0830', '#4d2b8c', '#d074b8'], luz: '#e6c4ff', po: '#ffd0f4', obst: 'cristal',   deco: 'cogumelo',voa: 'ilha',    arco: 1.0, arcoCor: '#5fd8d0', cor: ['#251650', '#58c8c4', '#9a6fd8'] },
  { id: 'bacteria', pt: 'Dentro de uma bactéria', en: 'Inside a bacterium',      k: .115,  larg: 17, g: 20, relevo: 0,
    ceu: ['#0a3a34', '#1f9476', '#c2f2b4'], luz: '#d8ffd8', po: '#e4ffd0', obst: 'ameba',     deco: 'flagelo',voa: 'ribossomo',arco: 2.0, arcoCor: '#9be8b0', cor: ['#0b3a3e', '#7fe0a0', '#c8f0a0'] },
  { id: 'arteria',  pt: 'Dentro de alguém',       en: 'Inside someone',          k: .125,  larg: 15, g: 21, relevo: 0,
    ceu: ['#38040f', '#a51d34', '#ff9a7c'], luz: '#ffd2c4', po: '#ffc4b4', obst: 'plaqueta',  deco: 'vilo',   voa: 'hemacia',  arco: 2.0, arcoCor: '#ffd9c4', cor: ['#3a0a20', '#e06a6a', '#d8283c'] },
  { id: 'garrafa',  pt: 'Dentro de uma garrafa',  en: 'Inside a bottle',         k: .105,  larg: 16, g: 18, relevo: 0,
    ceu: ['#04101c', '#0f4854', '#8edcc8'], luz: '#d4fff2', po: '#e0fff6', obst: 'rolha',     deco: 'bolha',  voa: 'barco',    arco: 2.0, arcoCor: '#c8fff0', cor: ['#3a2a22', '#8fe0d0', '#f4eed8'] },
];
