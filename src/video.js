// Vídeo curto para postar. Só grava os segundos em volta de um corte, num quadro pequeno em pé, com o lugar e o endereço do jogo.
// Nada sai do aparelho: o arquivo só vai para algum lugar quando a pessoa toca em postar.
const TIPOS = ['video/mp4;codecs=avc1.42E01E', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'];
export function criarVideo({ tela, L }) {
  const tipo = typeof MediaRecorder === 'function' && HTMLCanvasElement.prototype.captureStream ? TIPOS.find(t => MediaRecorder.isTypeSupported(t)) : ''; let q = null, c = null, g = null, ped = [], info = null, arq = null, vez = 0, prox = 0;
  const larga = () => { vez++; try { if (g?.state === 'recording') g.stop(); } catch {} g = null; ped = []; info = null; arq = null; };
  const letra = (tx, x, y, t, cor, al = 'left') => { c.font = `400 ${t}px 'Titan One',sans-serif`; c.textAlign = al; c.lineJoin = 'round'; c.lineWidth = t * .24; c.strokeStyle = '#1a1836'; c.strokeText(tx, x, y); c.fillStyle = cor; c.fillText(tx, x, y); };
  return {
    get vale() { return !!g || !!arq; }, get arquivo() { return arq; }, larga,
    comeca(dados) { if (!tipo) return; larga(); try { if (!q) { q = document.createElement('canvas'); q.width = 540; q.height = 960; c = q.getContext('2d', { alpha: false }); } info = dados; prox = 0; const v = vez, st = q.captureStream(30); g = new MediaRecorder(st, { mimeType: tipo, videoBitsPerSecond: 5e6 }); g.ondataavailable = e => { if (v === vez && e.data.size) ped.push(e.data); }; g.start(); } catch { g = null; } },
    // chamado logo depois de cada quadro desenhado, enquanto a imagem ainda está na tela
    quadro(ms) { if (!g || !info || ms < prox) return; prox = ms + 31; const d = info(); if (!d) return; const w = tela.width, h = tela.height, r = Math.min(w / 540, h / 960), a = 540 * r, b = 960 * r; c.drawImage(tela, (w - a) / 2, (h - b) / 2, a, b, 0, 0, 540, 960);
      letra(d.ganhou ? '1º' : d.lug + 'º', 26, 104, 88, d.lug === 1 || d.ganhou ? '#ffd21f' : d.lug === d.n ? '#ff6a55' : '#ffffff'); if (d.ganhou) letra(L === 'pt' ? 'GANHEI!' : 'I WON!', 270, 300, 84, '#ffd21f', 'center'); else if (!d.vivo) letra(L === 'pt' ? 'CAÍ FORA' : 'I AM OUT', 270, 300, 76, '#ff8a70', 'center'); else if (d.falta > 0 && d.falta < 7) letra((L === 'pt' ? 'CORTE EM ' : 'CUT IN ') + d.falta, 514, 74, 38, '#ffffff', 'right'); letra('Escorrega', 270, 890, 54, '#ffc21e', 'center'); c.font = "600 21px 'Signika',sans-serif"; c.lineWidth = 6; c.strokeText('franciscoalanv-ai.github.io/escorrega', 270, 926); c.fillStyle = '#fff'; c.fillText('franciscoalanv-ai.github.io/escorrega', 270, 926); },
    // para depois de alguns segundos e devolve se saiu um arquivo
    fecha(seg) { const v = vez, r = g; if (!r) return Promise.resolve(false); return new Promise(ok => { setTimeout(() => { if (v !== vez || r.state !== 'recording') return ok(false); r.onstop = () => { if (v !== vez) return ok(false); const t = tipo.split(';')[0]; arq = new File(ped, 'escorrega.' + (t.includes('mp4') ? 'mp4' : 'webm'), { type: t }); g = null; info = null; ok(arq.size > 20000); }; r.stop(); }, seg * 1000); }); },
  };
}
