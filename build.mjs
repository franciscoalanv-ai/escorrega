import { build } from 'esbuild'; import fs from 'fs';
const r = await build({ entryPoints: ['src/jogo.js'], bundle: true, minify: true, format: 'iife', write: false, target: 'es2020', legalComments: 'inline' });
fs.mkdirSync('docs', { recursive: true }); fs.writeFileSync('docs/index.html', fs.readFileSync('src/index.html', 'utf8').replace('/*JOGO*/', () => r.outputFiles[0].text.replaceAll('</script', '<\\/script')));
console.log('docs/index.html', Math.round(fs.statSync('docs/index.html').size / 1024) + ' KB');
