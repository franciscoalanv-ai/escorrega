// Sons gravados (docs/sons/*.mp3), carregados só quando fazem falta. Sem arquivo ou sem rede, tudo continua com o som sintetizado de som.js.
/* global SONS_NO_AR */
const TEM = new Set(typeof SONS_NO_AR === 'undefined' ? [] : SONS_NO_AR), BASE = (typeof location !== 'undefined' && /\/previa\/$/.test(location.pathname) ? '../' : '') + 'sons/';
// lugares em que a música sai de cena e entra o clima de cinema
export const FILME = { voo_orla: 'clima_voo', voo_jardim: 'clima_voo', voo_noite: 'clima_voo', ceu_baloes: 'clima_voo', nuvens: 'clima_voo', voo_raia: 'clima_mar', abismo: 'clima_mar', voo_cometa: 'clima_universo', lua: 'clima_universo', buraco: 'clima_universo', voo_tempestade: 'clima_fim', fim_ceu: 'clima_fim', fim_tudo: 'clima_fim', olimpo_mosaico: 'clima_olimpo', olimpo_escadaria: 'clima_olimpo', ruinas_trilhos: 'clima_ruinas', ruinas_roda: 'clima_ruinas' };
// lugares com música própria, diferente da música da fase
export const TRILHA = { olimpo_labirinto: 'sereia', olimpo_estige: 'sereia', juizo_lava: 'inferno', juizo_gelo: 'inferno', juizo_escada: 'ceu', juizo_vitral: 'ceu', juizo_portoes: 'ceu', juizo_luz: 'ceu' };
export function criarGravados(c, saidas) {
  const guard = {}, nunca = new Set(), tocando = {}; let lugar = null, clima = null, qualT = '', vigia = 0, atual = null; const MUDO = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=', fitas = TEM.size ? [0, 1, 2, 3].map(() => { const el = new Audio(), g = c.createGain(); el.preload = 'auto'; g.gain.value = 0; c.createMediaElementSource(el).connect(g); g.connect(saidas.clima); return { el, g, on: 0 }; }) : [], sobe = (f, v, seg) => { const t = c.currentTime; f.g.gain.cancelScheduledValues(t); f.g.gain.setTargetAtTime(v, t, seg / 3); };
  // tira o silêncio do codec e cose o fim no começo, para o laço não estalar; depois iguala o volume
  function prepara(b, laco) {
    const sr = b.sampleRate, nc = b.numberOfChannels, D = [...Array(nc)].map((_, k) => b.getChannelData(k)), lim = .004; let a = 0, z = b.length - 1; while (a < z && D.every(d => Math.abs(d[a]) < lim)) a++; while (z > a && D.every(d => Math.abs(d[z]) < lim)) z--; a = Math.max(0, a - 40);
    const n = z - a + 1, x = laco ? Math.min(sr * .9 | 0, n >> 2) : 0, r = c.createBuffer(nc, Math.max(1, n - x), sr); let e = 0, p = 0;
    for (let k = 0; k < nc; k++) { const o = r.getChannelData(k); for (let i = 0; i < n - x; i++) { let v = D[k][a + i]; if (i < x) { const t = i / x; v = v * Math.sin(t * Math.PI / 2) + D[k][a + n - x + i] * Math.cos(t * Math.PI / 2); } o[i] = v; e += v * v; p = Math.max(p, Math.abs(v)); } }
    const rms = Math.sqrt(e / (r.length * nc)) || 1; return { b: r, g: laco ? Math.min(.16 / rms, .95 / (p || 1), 6) : Math.min(.95 / (p || 1), 5) };
  }
  const pega = (k, laco) => { if (!TEM.has(k) || nunca.has(k)) return Promise.resolve(null); return guard[k] ??= fetch(BASE + k + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(d => c.decodeAudioData(d)).then(b => (guard[k].pronto = prepara(b, laco))).catch(() => { nunca.add(k); delete guard[k]; return null; }); };
  const liga = (o, v, seg) => { const t = c.currentTime; o.v.gain.cancelScheduledValues(t); o.v.gain.setTargetAtTime(v, t, seg / 3); if (!v) { o.s.stop(t + seg * 2.5); } };
  function laco(k, saida, seg, vol = 1) { return pega(k, 1).then(q => { if (!q) return null; const s = c.createBufferSource(), v = c.createGain(); s.buffer = q.b; s.loop = true; v.gain.value = 0; s.connect(v); v.connect(saida); s.start(0, Math.random() * q.b.duration); const o = { s, v }; liga(o, q.g * vol, seg); return o; }); }
  let vezL = 0, vezC = 0;
  // o que não é usado há tempo sai da memória: um ambiente decodificado pesa alguns MB
  const limpa = fica => { for (const k in guard) if (guard[k].longo && !fica.includes(k)) delete guard[k]; };
  return {
    tem: k => TEM.has(k) && !nunca.has(k),
    // troca o ambiente; `depois` já vai sendo baixado. Responde se há gravação para este lugar.
    lugar(k, depois, seg = 2) { const v = ++vezL; if (lugar) { liga(lugar, 0, seg); lugar = null; } limpa([k, depois, FILME[k], FILME[depois]]); laco(k, saidas.amb, seg).then(o => { if (guard[k]) guard[k].longo = 1; if (v !== vezL) { if (o) liga(o, 0, .3); return; } lugar = o; }); if (depois) pega(depois, 1).then(() => { if (guard[depois]) guard[depois].longo = 1; }); return this.tem(k); },
    clima(k, seg = 3) { const v = ++vezC; if (clima) { liga(clima, 0, seg); clima = null; } if (!k || !this.tem(k)) return false; laco(k, saidas.clima, seg).then(o => { if (guard[k]) guard[k].longo = 1; if (v !== vezC) { if (o) liga(o, 0, .3); return; } clima = o; }); return true; },
    // música: toca em fluxo, sem carregar tudo na memória. Duas fitas se revezam para o laço não ter buraco
    solta() { for (const f of fitas) { f.el.src = MUDO; f.el.play().then(() => f.el.pause()).catch(() => {}); } },
    trilha(k, vol = 1, seg = 1.6) { const q = this.tem(k) ? k : ''; if (q === qualT) return !!q; qualT = q; for (const f of fitas) if (f.on) { f.on = 0; sobe(f, 0, seg); f.mata = setTimeout(() => f.el.pause(), seg * 1600); } clearInterval(vigia); if (!q) return false; const toca = (s, de) => { const f = fitas.find(f => !f.on && f.el.paused) || fitas.find(f => !f.on); if (!f) return; clearTimeout(f.mata); f.on = 1; f.el.src = BASE + q + '.mp3'; f.el.play().catch(() => { f.on = 0; }); f.el.onerror = () => { if (f.on) { f.on = 0; nunca.add(q); } }; sobe(f, vol, s); atual = f; }; toca(seg); vigia = setInterval(() => { const e = atual?.el; if (e && e.duration && !e.paused && e.currentTime > e.duration - 2.6) { const v = atual; v.on = 0; sobe(v, 0, 2.4); v.mata = setTimeout(() => v.el.pause(), 3200); toca(2.2); } }, 250); return true; },
    // efeito solto. Devolve falso quando ainda não chegou, e aí toca o sintetizado
    efeito(k, vol = 1, tom = 1, pan = 0) { const q = guard[k]?.pronto; if (!q) { pega(k); return false; } const t = c.currentTime; if (tocando[k] > t - .05) return true; tocando[k] = t; const s = c.createBufferSource(), v = c.createGain(); s.buffer = q.b; s.playbackRate.value = tom; v.gain.value = q.g * vol; s.connect(v); let f = v; if (pan && c.createStereoPanner) { f = c.createStereoPanner(); f.pan.value = Math.max(-1, Math.min(1, pan)); v.connect(f); } f.connect(saidas.fx); s.start(); return true; },
    junta(l) { let p = Promise.resolve(); l.filter(k => TEM.has(k)).forEach(k => { p = p.then(() => pega(k)); }); return p; }, laco, liga,
  };
}
// quem faz barulho quando passa
export const PASSA = [[/onibus|caminhao|van$/, 'onibus_passa'], [/trem|locomotiva|vagao/, 'trem_passa'], [/aviao|avioneta|teco/, 'avioneta_passa'], [/abelha|mosca|mosquito|libelula|zangao/, 'abelha_passa'], [/aranha/, 'aranha'], [/buscape/, 'buscape'], [/harpia/, 'harpia'], [/minotauro|touro/, 'minotauro'], [/biga|carruagem/, 'biga'], [/medusa/, 'medusa_sibilo'], [/bigorna|martelo/, 'bigorna'], [/raio/, 'raio'], [/arara/, 'arara_grito'], [/sanfona/, 'sanfona_acorde'], [/zabumba|tambor/, 'zabumba'], [/prato/, 'prato_bateria']];
export const BATE = [[/pedra|rocha|asteroide|estatua|coluna|estalag|cristal|marmore|tijolo|concreto|cone_pedra|gelo/, 'batida_pedra'], [/onda|agua|gota|peixe|alga|boia|medusa|barco/, 'batida_agua'], [/almofada|urso|meia|travesseiro|pao|tomate|fruta|brocolis|hemacia|celula|bacteria|cabelo|nuvem|bola|petala|cogumelo|flor/, 'batida_macia'], [/tronco|caixa|mesa|cadeira|lapis|banco|barril|jangada|galho|bloco|carroca|palete|violao|piano/, 'batida_madeira']];
export const acha = (l, n, p) => l.find(x => x[0].test(n))?.[1] || p;
