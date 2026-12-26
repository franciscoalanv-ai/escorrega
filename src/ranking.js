// Ranking mundial. Fica desligado até existir um banco (Supabase). A chave daqui é a pública, feita para ficar no navegador:
// o banco só aceita as duas funções de ranking.sql, que conferem o que chega.
const SERVIDOR = { url: '', chave: '' };
const meu = () => { try { let t = localStorage.getItem('escorrega.quem'); if (!t) { t = crypto.randomUUID(); localStorage.setItem('escorrega.quem', t); } return t; } catch { return crypto.randomUUID(); } };
async function chama(fn, dados) { const c = new AbortController(), t = setTimeout(() => c.abort(), 8000); try { const r = await fetch(`${SERVIDOR.url}/rest/v1/rpc/${fn}`, { method: 'POST', signal: c.signal, headers: { apikey: SERVIDOR.chave, 'Content-Type': 'application/json' }, body: JSON.stringify(dados) }); const j = await r.json().catch(() => null); if (!r.ok) throw new Error(/nome/.test(j?.message || '') ? 'nome' : 'rede'); return j; } finally { clearTimeout(t); } }
export const ranking = {
  get ligado() { return !!(SERVIDOR.url && SERVIDOR.chave); },
  envia: (apelido, metros, dia) => chama('registrar_corrida', { p_quem: meu(), p_apelido: apelido, p_metros: metros, p_dia: dia }),
  lista: dia => chama('ver_ranking', { p_quem: meu(), p_dia: dia }),
};
