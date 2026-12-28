import { build } from 'esbuild'; import fs from 'fs';
// só entram na lista os sons que existem de verdade em docs/sons
const SONS = fs.existsSync('docs/sons') ? fs.readdirSync('docs/sons').filter(f => f.endsWith('.mp3')).map(f => f.slice(0, -4)) : [];
// o three supõe que o material ainda existe quando a compilação termina; aqui ele pode já ter sido trocado
const conserto = { name: 'conserto', setup(b) { b.onLoad({ filter: /three\.module\.js$/ }, async a => ({ contents: fs.readFileSync(a.path, 'utf8').replace('if ( program.isReady() )', 'if ( ! program || program.isReady() )'), loader: 'js' })); } };
const r = await build({ plugins: [conserto], entryPoints: ['src/jogo.js'], bundle: true, minify: true, format: 'iife', write: false, target: 'es2020', legalComments: 'inline', define: { VERSAO: JSON.stringify(JSON.parse(fs.readFileSync('package.json')).version), SONS_NO_AR: JSON.stringify(SONS), LACOS: JSON.stringify(fs.existsSync('sons/lacos.json') ? JSON.parse(fs.readFileSync('sons/lacos.json')) : {}) } });
// letras embutidas: o arquivo final não busca nada na rede (licenças OFL em src/fontes/)
const FONTES = [['Paytone One', 400, 'paytone-one-latin-400-normal'], ['Signika', 600, 'signika-latin-600-normal']];
const letras = FONTES.map(([n, p, a]) => `@font-face{font-family:'${n}';font-weight:${p};src:url(data:font/woff2;base64,${fs.readFileSync(`src/fontes/${a}.woff2`, 'base64')}) format('woff2')}`).join('\n');
const LG = JSON.parse(fs.readFileSync('src/logo/pos.json')).l.map(([x, y, w, h], k) => `.logo i:nth-child(${k + 1}){left:${x}%;top:${y}%;width:${w}%;height:${h}%;--k:${k};--g:${[-14, 11, -9, 16, -12, 9, -15, 12, 20][k]}deg;background-image:url(data:image/webp;base64,${fs.readFileSync(`src/logo/l${k + 1}.webp`, 'base64')})}`).join('\n');
fs.mkdirSync('docs', { recursive: true }); fs.writeFileSync('docs/index.html', fs.readFileSync('src/index.html', 'utf8').replace('/*FONTES*/', () => letras).replace('/*LOGO*/', () => LG).replace('/*CARREGA*/', () => fs.readFileSync('src/carrega.html.js', 'utf8')).replace('/*JOGO*/', () => r.outputFiles[0].text.replaceAll('</script', '<\\/script')));
fs.writeFileSync('docs/versao.txt', JSON.parse(fs.readFileSync('package.json')).version);
console.log('docs/index.html', Math.round(fs.statSync('docs/index.html').size / 1024) + ' KB');
