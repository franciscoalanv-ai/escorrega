// Ranking mundial. Fica desligado até existir um banco (Supabase). A chave daqui é a pública, feita para ficar no navegador:
// o banco só aceita as duas funções da pasta servidor/, que conferem o que chega.
export const SERVIDOR = { url: 'https://zwcxrxvnwmzvcxmjuznk.supabase.co', chave: 'sb_publishable_VgMugJLTu6E2c1epqUIXow_-sK-DA4q' };
const meu = () => { try { let t = localStorage.getItem('escorrega.quem'); if (!t) { t = crypto.randomUUID(); localStorage.setItem('escorrega.quem', t); } return t; } catch { return crypto.randomUUID(); } };
async function chama(fn, dados) { const c = new AbortController(), t = setTimeout(() => c.abort(), 8000); try { const r = await fetch(`${SERVIDOR.url}/rest/v1/rpc/${fn}`, { method: 'POST', signal: c.signal, headers: { apikey: SERVIDOR.chave, 'Content-Type': 'application/json' }, body: JSON.stringify(dados) }); const j = await r.json().catch(() => null); if (!r.ok) throw new Error(/nome/.test(j?.message || '') ? 'nome' : 'rede'); return j; } finally { clearTimeout(t); } }
export const ranking = {
  get ligado() { return !!(SERVIDOR.url && SERVIDOR.chave); },
  envia: (apelido, metros, dia) => chama('registrar_corrida', { p_quem: meu(), p_apelido: apelido, p_metros: metros, p_dia: dia }),
  lista: dia => chama('ver_ranking', { p_quem: meu(), p_dia: dia }),
};
// Pagamento: cada item tem uma página do Stripe. Depois de pagar, ela volta para cá com ?compra=item&s=recibo.
// Só no site: dentro de aplicativo de loja a venda tem que usar o pagamento da própria loja.
// Itens à venda: passe, passe_heroi, novato, fase10, moedas500, moedas1500, moedas4000, dimas300, dimas1000 (preços em loja.js).
// As páginas da 0.11 saíram porque o nome lá não batia mais com o que o jogo entrega. Sem página, o botão mostra "em breve".
const PAGINA = {
};
const noSite = typeof location !== 'undefined' && !window.Capacitor && /(^|\.)github\.io$|^localhost$/.test(location.hostname);
export const caixa = {
  get ligado() { return noSite && Object.keys(PAGINA).length > 0; },
  tem: item => noSite && !!PAGINA[item],
  abre(item) { const u = new URL(PAGINA[item]); if (u.protocol !== 'https:' || u.hostname !== 'buy.stripe.com') throw new Error('rede'); location.href = u.href; },
};
