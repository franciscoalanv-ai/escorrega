// Leva o jogo pronto (docs/) para dentro do aplicativo, sem o que só serve ao site
import fs from 'fs';
fs.rmSync('www', { recursive: true, force: true }); fs.cpSync('../docs', 'www', { recursive: true, filter: f => !/sw\.js$|manifest\.webmanifest$|previa|CNAME$|cartaz|capa/.test(f) });
fs.mkdirSync('assets', { recursive: true }); for (const f of ['icon-only.png', 'splash.png', 'splash-dark.png']) if (fs.existsSync('../docs/icones/app/' + f)) fs.copyFileSync('../docs/icones/app/' + f, 'assets/' + f);
