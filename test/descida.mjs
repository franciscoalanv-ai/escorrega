// O piloto automático desce várias vidas. Se ele sempre morre no mesmo lugar, a pista está injusta.
import { chromium } from 'playwright'; import path from 'path';
const exe = process.env.CHROMIUM || undefined, b = await chromium.launch({ executablePath: exe, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 320, height: 240 }, locale: 'pt-BR' }), erros = []; p.on('pageerror', e => erros.push(e.message)); p.on('console', m => m.type() === 'error' && erros.push(m.text()));
await p.goto('file://' + path.resolve('docs/index.html')); await p.waitForTimeout(500);
const r = await p.evaluate(async () => { const { J, passo, piloto } = window.__teste, saida = []; piloto(true); for (let n = 0; n < 14; n++) { window.__pular(1); let t = 0; while (J.modo === 'jogo' && t < 170) { passo(1); t++; } saida.push({ mundos: J.i, segundos: t, moedas: J.moedas, batida: +(J.S - J.i * 320).toFixed(0) }); } return saida; });
console.table(r); const ruins = r.filter(x => x.mundos < 8).length; console.log(`${r.length - ruins} de ${r.length} descidas completaram uma vida inteira.`, erros.length ? erros : 'Sem erros.'); await b.close();
if (erros.length || ruins > r.length / 3) process.exit(1);
