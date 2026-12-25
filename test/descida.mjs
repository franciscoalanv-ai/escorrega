// O piloto automático desce cada fase várias vezes. Se ele não chega, a pista está injusta.
import { chromium } from 'playwright'; import path from 'path';
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 160, height: 120 }, locale: 'pt-BR' }), erros = []; p.on('pageerror', e => erros.push(e.message)); p.on('console', m => m.type() === 'error' && erros.push(m.text()));
await p.goto('file://' + path.resolve('docs/index.html')); await p.waitForTimeout(500); let ruim = 0; const tab = [];
for (let f = 1; f <= 5; f++) { const r = await p.evaluate(f => { const { J, passo, piloto, FASES } = window.__teste, s = []; piloto(true); for (let n = 0; n < 6; n++) { window.__pular(f, 1); let t = 0; while (J.modo === 'jogo' && t < 150) { passo(1); t++; } s.push({ ok: J.modo === 'venceu', t, m: J.moedasReais, total: J.total, b: J.bat, i: J.i }); } return { nome: FASES[f - 1].pt, s }; }, f);
  const ok = r.s.filter(x => x.ok).length; if (ok < 4) ruim++; tab.push({ fase: r.nome, chegou: `${ok} de 6`, segundos: Math.round(r.s.reduce((a, x) => a + x.t, 0) / 6), moedas: `${Math.round(r.s.reduce((a, x) => a + x.m, 0) / 6)} de ${Math.round(r.s.reduce((a, x) => a + x.total, 0) / 6)}`, batidas: r.s.map(x => x.b).join(' '), parou: r.s.filter(x => !x.ok).map(x => x.i + 1).join(' ') }); }
console.table(tab); console.log(erros.length ? erros : 'Sem erros.'); await b.close(); if (erros.length || ruim) process.exit(1);
