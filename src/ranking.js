// Ranking mundial. Fica desligado até existir um banco (Supabase). A chave daqui é a pública, feita para ficar no navegador:
// o banco só aceita as duas funções da pasta servidor/, que conferem o que chega.
export const SERVIDOR = { url: 'https://zwcxrxvnwmzvcxmjuznk.supabase.co', chave: 'sb_publishable_VgMugJLTu6E2c1epqUIXow_-sK-DA4q', google: '919534496636-24bapoa0qsq8j9tq24g3fbn6hqv13m4j.apps.googleusercontent.com' }; // o ID do Google também é público
export const meu = () => { try { let t = localStorage.getItem('escorrega.quem'); if (!t) { t = crypto.randomUUID(); localStorage.setItem('escorrega.quem', t); } return t; } catch { return crypto.randomUUID(); } };
async function chama(fn, dados) { const c = new AbortController(), t = setTimeout(() => c.abort(), 8000); try { const r = await fetch(`${SERVIDOR.url}/rest/v1/rpc/${fn}`, { method: 'POST', signal: c.signal, headers: { apikey: SERVIDOR.chave, 'Content-Type': 'application/json' }, body: JSON.stringify(dados) }); const j = await r.json().catch(() => null); if (!r.ok) throw new Error(/^(nome|sala|ocupado)$/.exec(j?.message || '')?.[1] || (/nome/.test(j?.message || '') ? 'nome' : 'rede')); return j; } finally { clearTimeout(t); } }
export const ranking = {
  get ligado() { return !!(SERVIDOR.url && SERVIDOR.chave); },
  envia: (apelido, metros, dia) => chama('registrar_corrida', { p_quem: meu(), p_apelido: apelido, p_metros: metros, p_dia: dia }),
  lista: dia => chama('ver_ranking', { p_quem: meu(), p_dia: dia }),
};
// Multiplayer: a sala de espera. Quem entra numa aba é uma pessoa: duas abas do mesmo aparelho não dividem a vaga
const daqui = crypto.randomUUID(); export const sala = {
  entra: (apelido, pers, esc, codigo) => chama('sala_entrar', { p_quem: daqui, p_apelido: apelido, p_pers: pers, p_esc: esc, p_codigo: codigo }),
  ve: (id, pronto) => chama('sala_ver', { p_sala: id, p_quem: daqui, p_pronto: pronto }),
  sai: id => fetch(`${SERVIDOR.url}/rest/v1/rpc/sala_sair`, { method: 'POST', keepalive: true, headers: { apikey: SERVIDOR.chave, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_sala: id, p_quem: daqui }) }).catch(() => {}),
};
// Pagamento: servidor/functions/loja abre a página do Stripe e depois confere se foi paga. Nada é entregue só pelo endereço.
// Fica desligado, e a loja mostra "em breve", até a chave do Stripe ser guardada nos segredos do Supabase.
// Só no site: dentro de aplicativo de loja a venda tem que usar o pagamento da própria loja.
const noSite = typeof location !== 'undefined' && !window.Capacitor && window.top === window.self && /(^|\.)github\.io$|^(www\.)?escorrega\.app$/.test(location.hostname);
async function loja(corpo) { const c = new AbortController(), t = setTimeout(() => c.abort(), 12000); try { const r = await fetch(SERVIDOR.url + '/functions/v1/loja', { method: corpo ? 'POST' : 'GET', signal: c.signal, headers: { apikey: SERVIDOR.chave, ...(corpo ? { 'Content-Type': 'application/json' } : {}) }, body: corpo ? JSON.stringify(corpo) : undefined }), j = await r.json(); if (!r.ok) throw new Error('rede'); return j; } finally { clearTimeout(t); } }
let ligada = false; const PEND = 'escorrega.pendentes', le = () => { try { const l = JSON.parse(localStorage.getItem(PEND)); return Array.isArray(l) ? l.slice(-10) : []; } catch { return []; } }, poe = l => { try { localStorage.setItem(PEND, JSON.stringify(l.slice(-10))); } catch {} };
export const caixa = {
  tem: () => noSite && ligada,
  async acorda() { if (!noSite) return false; try { ligada = (await loja()).ligada === true; } catch {} return ligada; },
  async abre(item) { const r = await loja({ item, quem: meu() }), u = new URL(r.url); if (u.protocol !== 'https:' || u.hostname !== 'checkout.stripe.com') throw new Error('rede'); poe([...le(), r.sessao]); location.href = u.href; },
  // o que foi pago e ainda não chegou: serve também para quem fechou a página antes de voltar
  async confere(entrega) { let n = 0; if (!noSite) return n; for (const s of le()) { try { const r = await loja({ sessao: s, quem: meu() }); if (r.pago && entrega(r.item, s) !== null) { n = r.item; poe(le().filter(x => x !== s)); } else if (r.morta) poe(le().filter(x => x !== s)); } catch {} } return n; },
};
