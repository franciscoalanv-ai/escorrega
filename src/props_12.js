// Peças da 0.12: a rampinha amarela, as setas do chão, o painel de luz da passagem e o corrimão.
const { PI } = Math, LI = 0, MD = 1, ME = 8, AM = '!#ffc62a', PR = '#0c0a14';
const B = (c, x, y, z, w, h, d, r, m) => ['caixa', c, [x, y, z], [w, h, d], r, m], C = (c, x, y, z, w, h, d, r, m) => ['cil', c, [x, y, z], [w, h, d ?? w], r, m];
const N = (n, f) => Array.from({ length: n }, (_, i) => f(i)).flatMap(r => typeof r[0] === 'string' ? [r] : r), lados = f => [-1, 1].map(f).flatMap(r => typeof r[0] === 'string' ? [r] : r);
// rampinha: amarela com setas pretas apontando para cima. W largura, H altura, D comprimento
const rampinha = (W, H, D) => [['cunha', '#e09a10', [0, 0, 0], [W, H, D, 1.3], 0, LI], B(PR, 0, H / 2, -D / 2 + .05, W, H - .04, .16, 0, LI), ['curva', AM, [0, .05, 0], [W - .1, H, D, 0, 1, 1.3, 0], 0, LI]];
const seta = (z, w, y = .05, c = '!#ffc21e', e = .42) => lados(s => B(c, s * w * .25, y, z, w * .58, .05, e, [0, s * -.62, 0], LI));
// a seta em cima da rampa é feita de chapinhas inclinadas, uma de cada lado, que se encontram na ponta
const setaR = (W, H, D) => N(3, i => { const t = .24 + i * .27, h = H * t ** 1.3, a = Math.atan(H * 1.3 * t ** .3 / D); return lados(s => B(PR, s * W * .19, h + .16, (.5 - t) * D, W * .46, .16, D * .13, [a, s * -.55, 0], LI)); });
const rampa = (W, H, D) => [...rampinha(W, H, D), ...setaR(W, H, D), ...lados(s => B(PR, s * (W / 2 + .02), .12, 0, .16, .24, D, 0, LI))];
// poço no chão: borda de pedra e luz em anéis, larga como a pista
const poco = (p, a, b, c) => [C(a, 0, .03, 0, 11.6, .06, 11.6, 0, LI), C(b, 0, .06, 0, 8.4, .06, 8.4, 0, LI), C(c, 0, .09, 0, 4.6, .06, 4.6, 0, LI), ...N(20, i => { const g = i / 20 * 2 * PI; return B(p, Math.sin(g) * 5.95, .22, Math.cos(g) * 5.95, 1.75, .5, .95, [0, g, 0], 3); })];
export const PROPS_12 = {
  rampa_seta: rampa(5.2, 2.2, 7), poder_rampa: rampa(4.2, 1.5, 4.6), seta_chao: seta(0, 3.0, .06, '!#ffc21e', .5),
  // faixa azul com setas: aqui se pula. Aparece antes de toda fileira que fecha a pista
  marca_pulo: [B('!#38d8ff', 0, .03, .9, 12.4, .04, .22, 0, LI), ...[-4.2, 0, 4.2].flatMap(x => [0, 1].flatMap(k => lados(s => B(k ? '!#ffffff' : '!#38d8ff', x + s * .52, .04, -.2 - k * .8, 1.25, .05, .34, [0, s * -.72, 0], LI))))],
  // painel da passagem: luz, com um quadrado dentro do outro. É sempre o mesmo, em todas as fases
  poco_luz: poco('#e8a83a', '!#ffd77a', '!#fff0c0', '!#ffffff'), poco_agua: poco('#8a7a68', '!#2f9fd8', '!#7fdcff', '!#e8fbff'), poco_noite: poco('#5a4a9a', '!#4a2ad0', '!#9a7aff', '!#f0e8ff'),
  tampa_luz: [B('!#ffe9b0', 0, 6, -.1, 12, 9, .1), B('!#fff4d2', 0, 6, 0, 9.4, 7, .1), B('!#fffaf0', 0, 6, .1, 6.4, 4.8, .1), B('!#ffffff', 0, 6, .2, 3.2, 2.4, .1)],
  // superfície de água e céu de estrelas: mesma porta, outro lugar do outro lado
  tampa_agua: [B('!#58c8f0', 0, 6, -.1, 12, 9, .1), ...N(5, i => B(i % 2 ? '!#8fe4ff' : '!#c8f6ff', 0, 2.3 + i * 1.85, .02 + i * .01, 12, .62, .1)), ...N(10, i => ['esf', '!#ffffff', [-5 + (i * 37 % 100) / 10, 2.2 + (i * 53 % 80) / 10, .16], [.4, .4, .1], 0, LI])],
  tampa_noite: [B('!#6a4ae0', 0, 6, -.1, 12, 9, .1), B('!#8f70ff', 0, 6, 0, 8.6, 6.4, .1), B('!#c8b0ff', 0, 6, .1, 4.6, 3.4, .1), ...N(16, i => ['esf', '!#ffffff', [-5.4 + (i * 41 % 108) / 10, 2 + (i * 59 % 82) / 10, .22], [.26 + i % 3 * .1, .26 + i % 3 * .1, .08], 0, LI])],
  plat_corrimao: [['tubo_', 0]].slice(1).concat([C('#ff5a4a', 0, 1.40, -2.4, .30, 17.2, .30, [PI / 2, 0, 0], ME), C('#ffd25a', 0, 1.40, 6.3, .34, .5, .34, [PI / 2, 0, 0], ME), C('#ff5a4a', 0, .72, 8.7, .30, 4.9, .30, [PI / 2 + .29, 0, 0], ME), C('#ffd25a', 0, 1.40, -10.9, .38, .4, .38, [PI / 2, 0, 0], ME), ...N(5, i => [C('#dfe6f0', 0, .7, 5.6 - i * 4, .16, 1.4, .16, 0, ME), C('#8a94a8', 0, .06, 5.6 - i * 4, .7, .12, .7, 0, ME)])]),
};
