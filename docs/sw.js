// Guarda o jogo no aparelho: abre sem internet e os sons não são baixados de novo a cada visita.
const JOGO = 'escorrega-jogo', SONS = 'escorrega-sons';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(JOGO).then(c => c.addAll(['./', 'manifest.webmanifest', 'icones/i2-192.png'])).catch(() => {})); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => ![JOGO, SONS].includes(k)).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(new URL('./', location).pathname)) return;
  if (u.pathname.endsWith('/versao.txt')) return; // quem confere a versão fala direto com a rede
  // página: a versão nova sempre ganha; sem internet, vale a guardada
  if (e.request.mode === 'navigate') { const chave = u.pathname.endsWith('.html') ? u.pathname : './'; e.respondWith(fetch(u.href, { cache: 'no-cache' }).then(r => r.redirected ? fetch(e.request) : r).then(r => { if (r.ok) { const k = r.clone(); caches.open(JOGO).then(c => c.put(chave, k)); } return r; }).catch(() => caches.match(chave))); return; }
  // sons, fotos e ícones: responde na hora com o guardado e confere por trás se mudou. Música pedida em pedaços vai direto para a rede
  if (e.request.headers.has('range')) { e.respondWith(caches.match(u.pathname).then(async r => { if (!r) { fetch(u.href).then(n => n.ok && caches.open(SONS).then(c => c.put(u.pathname, n))).catch(() => {}); return fetch(e.request); } const b = await r.arrayBuffer(), m = /bytes=(\d+)-(\d*)/.exec(e.request.headers.get('range')) || [0, 0, ''], a = +m[1], z = m[2] ? +m[2] : b.byteLength - 1; return new Response(b.slice(a, z + 1), { status: 206, headers: { 'Content-Type': r.headers.get('Content-Type') || 'audio/mpeg', 'Content-Range': `bytes ${a}-${z}/${b.byteLength}`, 'Content-Length': String(z + 1 - a), 'Accept-Ranges': 'bytes' } }); })); return; }
  e.respondWith(caches.open(SONS).then(async c => { const k = u.pathname.includes('/barro/') ? u.pathname + u.search : u.pathname, g = await c.match(k), rede = fetch(e.request).then(r => { if (r.ok && r.status === 200) c.put(k, r.clone()); return r; }); if (g) { rede.catch(() => {}); return g; } return rede; }));
});
