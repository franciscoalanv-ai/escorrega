// Conta: entrar com o Google pelo Supabase, só com fetch, e guardar o progresso na tabela `progresso` (servidor/conta.sql).
// O aparelho manda sempre: sem rede ou sem conta o jogo segue igual, e o que está na nuvem se junta ao que está aqui, sem apagar nada.
import { SERVIDOR, meu } from './ranking.js';
const ESPERA = 20000, obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {}, lst = v => Array.isArray(v) ? v : [], une = (a, b) => [...new Set([...lst(a), ...lst(b)])];
const b64 = u => btoa(String.fromCharCode(...u)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), abre = c => JSON.parse(decodeURIComponent(escape(atob(c)))), fecha = o => btoa(unescape(encodeURIComponent(JSON.stringify(o))));
// o banco devolve as chaves em outra ordem: para comparar, põe todas em ordem
const reto = v => Array.isArray(v) ? v.map(reto) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, reto(v[k])])) : v, igual = (a, b) => JSON.stringify(reto(a)) === JSON.stringify(reto(b));
// o que sobe é o do aparelho mais o que só a nuvem conhece (por exemplo, um item de uma versão mais nova do jogo)
export function completa(n, l) {
  if (!n) return l; const r = { ...n, ...l }; for (const k of ['tem', 'cartas', 'recibos', 'dpago']) r[k] = une(n[k], l[k]); r.est = { ...obj(n.est) }; for (const [k, v] of Object.entries(obj(l.est))) r.est[k] = Math.max(+r.est[k] || 0, v); r.mis = { ...obj(n.mis), ...obj(l.mis), feitas: une(n.mis?.feitas, l.mis?.feitas) }; r.rec = { ...obj(n.rec), ...obj(l.rec) }; r.cofre = { ...obj(n.cofre), ...obj(l.cofre) }; return r;
}
// x: { guarda, leva(), traz(código), ao(estado) }
export function criarConta(x) {
  const { guarda } = x, U = SERVIDOR.url.replace(/\/+$/, ''), agora = () => Date.now(), sessao = () => { const s = guarda.le('sessao', null); return s?.rt && s?.uid ? s : null; }, larga = () => { try { localStorage.removeItem('escorrega.sessao'); } catch {} };
  let estado = '', nuvem = null, versao = 0, lida = false, lidaEm = 0, rodando = false, denovo = false, suja = false, ult = 0, tm = 0, renova = null, juntando = false, google = null, porEmail = false;
  const poe = e => { if (estado !== e) { estado = e; x.ao(e); } };
  const pagina = () => location.protocol.startsWith('http') ? location.origin + location.pathname.replace(/index\.html$/, '') : '';
  async function pede(cam, { metodo = 'GET', corpo, cab = {}, at = '', keepalive = false } = {}) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 10000); let r, j = null;
    try { r = await fetch(U + cam, { method: metodo, signal: c.signal, keepalive, cache: 'no-store', headers: { apikey: SERVIDOR.chave, ...(corpo ? { 'Content-Type': 'application/json' } : {}), ...(at ? { Authorization: 'Bearer ' + at } : {}), ...cab }, body: corpo ? JSON.stringify(corpo) : undefined }); const tx = await r.text(); try { j = tx ? JSON.parse(tx) : null; } catch {} } catch { throw new Error('rede'); } finally { clearTimeout(t); }
    if (r.ok) return j; if (r.status >= 500 || r.status === 429 || r.status === 408) throw new Error('rede'); throw Object.assign(new Error(r.status === 401 ? '401' : r.status === 409 ? 'conflito' : 'erro'), { status: r.status, cod: j?.error_code || j?.code || '' });
  }
  const guardaS = j => { if (!j?.access_token || !j.refresh_token || !(j.user?.id || sessao()?.uid)) throw new Error('erro'); const a = sessao(); guarda.poe('sessao', { at: j.access_token, rt: j.refresh_token, exp: Math.floor(agora() / 1000) + (+j.expires_in || 3600), uid: j.user?.id || a.uid, email: j.user?.email || a?.email || '' }); };
  // crachá válido; se venceu, troca por outro. Duas abas podem trocar juntas: vale o mais novo que estiver guardado
  async function cracha(forca) {
    const s = sessao(); if (!s) throw new Error('sessao'); if (!forca && s.exp - 60 > agora() / 1000) return s.at;
    return renova ??= (async () => { try { const j = await pede('/auth/v1/token?grant_type=refresh_token', { metodo: 'POST', corpo: { refresh_token: s.rt } }); if (!sessao()) throw new Error('sessao'); guardaS(j); return j.access_token; } catch (e) { if (e.message === 'rede') throw e; const n = sessao(); if (n && n.rt !== s.rt) return n.at; throw new Error('sessao'); } })().finally(() => { renova = null; });
  }
  async function com(cam, o = {}) { try { return await pede(cam, { ...o, at: await cracha() }); } catch (e) { if (e.message !== '401') throw e; } try { return await pede(cam, { ...o, at: await cracha(true) }); } catch (e) { throw e.message === '401' ? new Error('sessao') : e; } }
  const daqui = uid => '/rest/v1/progresso?usuario=eq.' + encodeURIComponent(uid);
  async function baixa(uid) {
    const l = await com(daqui(uid) + '&select=dados,versao'), r = lst(l)[0]; if (sessao()?.uid !== uid) throw new Error('trocou'); nuvem = r ? obj(r.dados) : null; versao = r ? +r.versao || 0 : 0; lida = true; lidaEm = agora();
    if (nuvem && nuvem.v === 1) { juntando = true; x.traz(fecha(nuvem)); juntando = false; x.ao(estado); }
  }
  // grava só se ninguém gravou no meio. false: alguém gravou, é preciso ler e juntar de novo
  async function grava(uid, corpo, keepalive) {
    const cab = { Prefer: 'return=representation' }; let l;
    try { l = versao ? await com(daqui(uid) + `&versao=eq.${versao}&select=versao`, { metodo: 'PATCH', corpo: { dados: corpo, versao: versao + 1 }, cab, keepalive }) : await com('/rest/v1/progresso?select=versao', { metodo: 'POST', corpo: { usuario: uid, dados: corpo, versao: 1 }, cab, keepalive }); } catch (e) { if (e.message === 'conflito') return false; throw e; }
    if (!lst(l).length) return false; versao = +l[0].versao; nuvem = corpo; return true;
  }
  async function sinc(saindo = false) {
    const s = sessao(); if (!s || !U) return; if (rodando) { denovo = true; return; } const dono = guarda.le('dono', ''); if (dono && dono !== s.uid) return poe('outra'); rodando = true; clearTimeout(tm); tm = 0; ult = agora(); if (!lida) poe('juntando');
    try { if (!lida) await baixa(s.uid); let ok = false; for (let k = 0; k < 4 && !ok; k++) { suja = false; const corpo = completa(nuvem, abre(x.leva())); if (nuvem && igual(corpo, nuvem)) { ok = true; break; } if (estado !== 'ok') poe('salvando'); ok = await grava(s.uid, corpo, saindo); if (!ok) await baixa(s.uid); } if (!ok) throw new Error('rede'); if (sessao()?.uid === s.uid) { guarda.poe('dono', s.uid); poe('ok'); } }
    catch (e) { suja = true; if (e.message === 'trocou') ; else if (e.message === 'sessao') { lida = false; if (sessao()) { larga(); poe('venceu'); } } else { poe(e.message === 'rede' ? 'semrede' : 'erro'); marca(60000); } }
    rodando = false; if (denovo) { denovo = false; suja = true; marca(); }
  }
  // no máximo uma gravação a cada 20 segundos
  function marca(ms) { if (tm || !sessao()) return; tm = setTimeout(() => { tm = 0; sinc(); }, ms ?? Math.max(0, ult + ESPERA - agora())); }
  const sai = () => { if (suja && lida && sessao()) sinc(true); };
  const prova = async mail => { const v = b64(crypto.getRandomValues(new Uint8Array(48))); guarda.poe('pkce', { v, em: agora(), mail }); return { code_challenge: b64(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)))), code_challenge_method: 's256' }; };
  // volta do Google: ?code=... quando deu certo, ?error=... quando não
  // o login volta direto para o jogo, com um bilhete assinado pelo Google: assim a tela do Google mostra o endereço do jogo, e não o do banco
  const direto = () => !!SERVIDOR.google && /(^|\.)github\.io$|^(www\.)?escorrega\.app$/.test(location.hostname), hex = u => [...u].map(n => n.toString(16).padStart(2, '0')).join('');
  async function volta() {
    const g = new URLSearchParams(location.hash.slice(1)), bil = g.get('id_token'), pg = guarda.le('pkce', null);
    if (bil) { history.replaceState(null, '', location.pathname + location.search); try { localStorage.removeItem('escorrega.pkce'); } catch {} if (!pg?.nonce || pg.st !== g.get('state') || agora() - pg.em > 9e5) { poe('navegador'); return true; } poe('entrando');
      try { guardaS(await pede('/auth/v1/token?grant_type=id_token', { metodo: 'POST', corpo: { provider: 'google', id_token: bil, nonce: pg.nonce } })); lida = false; await sinc(); } catch (e) { poe('falhou'); } return true; }
    const q = new URLSearchParams(location.search), h = new URLSearchParams(location.hash.slice(1)), cod = q.get('code'), er = q.get('error') || h.get('error'), p = guarda.le('pkce', null); if (!cod && !er) return false; if (!p && er) return false;
    for (const k of ['code', 'error', 'error_code', 'error_description', 'state']) q.delete(k); history.replaceState(null, '', location.pathname + (q.size ? '?' + q : '')); try { localStorage.removeItem('escorrega.pkce'); } catch {}
    if (er) { poe(er === 'access_denied' ? 'negou' : 'falhou'); return true; } if (!p?.v || agora() - p.em > (p.mail ? 864e5 : 9e5)) { poe('navegador'); return true; } poe('entrando');
    try { guardaS(await pede('/auth/v1/token?grant_type=pkce', { metodo: 'POST', corpo: { auth_code: cod, code_verifier: p.v } })); lida = false; if (p.mail === 'senha') guarda.poe('trocaSenha', 1); await sinc(); } catch (e) { poe(e.message === 'rede' ? 'falhou' : 'navegador'); } return true;
  }
  return {
    get ligado() { return !!(U && SERVIDOR.chave && pagina() && !window.Capacitor && crypto.subtle); }, get noApp() { return !!window.Capacitor; }, get estado() { return estado; }, get dentro() { return !!sessao(); }, get email() { return sessao()?.email || ''; },
    // o jogo guardou algo no aparelho
    mudou() { if (juntando) return; suja = true; marca(); },
    // devolve true quando a página acabou de voltar do Google
    inicia() {
      if (!this.ligado) return false; const v = new URLSearchParams(location.search), voltou = v.has('code') || /[#&]id_token=/.test(location.hash) || !!guarda.le('pkce', null) && (v.has('error') || /[#&]error=/.test(location.hash)); if (voltou) volta(); else if (sessao()) sinc();
      addEventListener('visibilitychange', () => { if (document.hidden) sai(); else if (sessao() && agora() - lidaEm > 6e5) { lida = false; sinc(); } }); addEventListener('pagehide', sai); addEventListener('online', () => { if (sessao() && estado === 'semrede') sinc(); }); return voltou;
    },
    // o Google está ligado no servidor? null: ainda não se sabe. Só pergunta quando o perfil abre, e quem já entrou não precisa
    get google() { return google; }, async confere() { if (google || !this.ligado || sessao()) return; try { const s = await pede('/auth/v1/settings'); google = s?.external?.google === true; porEmail = s?.external?.email === true && s.disable_signup !== true && (s.mailer_autoconfirm === true || SERVIDOR.email === true); } catch { google = null; } x.ao(estado); },
    async entra() { if (direto()) { const n = b64(crypto.getRandomValues(new Uint8Array(32))), st = b64(crypto.getRandomValues(new Uint8Array(16))), h = hex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(n)))); guarda.poe('pkce', { nonce: n, st, em: agora() }); poe('entrando'); location.href = 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ client_id: SERVIDOR.google, redirect_uri: pagina(), response_type: 'id_token', scope: 'openid email profile', nonce: h, state: st, prompt: 'select_account' }); return; } const v = b64(crypto.getRandomValues(new Uint8Array(48))), d = b64(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)))); guarda.poe('pkce', { v, em: agora() }); poe('entrando'); location.href = `${U}/auth/v1/authorize?${new URLSearchParams({ provider: 'google', redirect_to: pagina(), code_challenge: d, code_challenge_method: 's256' })}`; },
    // proteção (servidor/protecao.sql). direitos: o que está pago de verdade, ou null se o servidor não respondeu. Enquanto o servidor não tiver isto, o código para outro aparelho fica escondido
    codigoLigado: false,
    async chama(fn, corpo) { return (sessao() ? com : pede)('/rest/v1/rpc/' + fn, { metodo: 'POST', corpo: { p_quem: meu(), ...corpo } }); },
    async direitos() { try { const l = await this.chama('meus_direitos'); if (!Array.isArray(l)) return null; this.codigoLigado = true; x.ao(estado); return l.map(String); } catch { return null; } },
    async criaCodigo() { return this.chama('criar_codigo', { p_dados: abre(x.leva()) }); },
    async abreCodigo(c) { const o = await this.chama('abrir_codigo', { p_codigo: c }); return o?.v === 1 ? x.traz(fecha(o)) : false; },
    // apelido: cada nome é de uma pessoa só (servidor/apelidos.sql). Responde 'ok', 'ocupado', 'ruim' ou 'rede'. Sem rede o nome vale aqui e é conferido depois
    async livre(n) { try { const o = { metodo: 'POST', corpo: { p_quem: meu(), p_apelido: n, p_guarda: false } }; return await (sessao() ? com : pede)('/rest/v1/rpc/apelido_pegar', o); } catch { return 'rede'; } },
    async nome(n) { let r; try { const o = { metodo: 'POST', corpo: { p_quem: meu(), p_apelido: n, p_guarda: true } }; r = await (sessao() ? com : pede)('/rest/v1/rpc/apelido_pegar', o); } catch { r = 'rede'; } if (r === 'ok' || r === 'rede') { if (guarda.le('apelido', '') !== n) { guarda.poe('apelido', n); guarda.poe('apelidoEm', agora()); this.mudou(); } } if (r === 'ok') { guarda.poe('nomeMeu', n + '|' + (sessao()?.uid || '')); guarda.poe('nomeEm', agora()); } return r; },
    // o nome que está aqui já é meu no servidor? Falso: precisa pedir (entrou na conta, ficou sem rede, ou faz mais de uma semana)
    get nomeCerto() { const n = guarda.le('apelido', ''); return !n || guarda.le('nomeMeu', '') === n + '|' + (sessao()?.uid || '') && agora() - guarda.le('nomeEm', 0) < 6048e5; },
    // e-mail e senha. Quando o servidor pede confirmação, a pessoa volta pelo link do e-mail, no mesmo navegador
    get porEmail() { return porEmail; }, get trocaSenha() { return !!sessao() && !!guarda.le('trocaSenha', 0); },
    async cria(email, senha) { const j = await pede('/auth/v1/signup?redirect_to=' + encodeURIComponent(pagina()), { metodo: 'POST', corpo: { email, password: senha, ...await prova('conta') } }); if (!j?.access_token) return 'confira'; guardaS(j); lida = false; sinc(); return 'ok'; },
    async entraS(email, senha) { guardaS(await pede('/auth/v1/token?grant_type=password', { metodo: 'POST', corpo: { email, password: senha } })); lida = false; sinc(); return 'ok'; },
    async esqueci(email) { await pede('/auth/v1/recover?redirect_to=' + encodeURIComponent(pagina()), { metodo: 'POST', corpo: { email, ...await prova('senha') } }); return 'enviou'; },
    async novaSenha(senha) { await com('/auth/v1/user', { metodo: 'PUT', corpo: { password: senha } }); try { localStorage.removeItem('escorrega.trocaSenha'); } catch {} return 'ok'; },
    // o aparelho tinha progresso de outra conta e a pessoa quis juntar
    juntar() { const s = sessao(); if (!s) return; guarda.poe('dono', s.uid); lida = false; sinc(); },
    async sair() { const s = sessao(); if (!s) return; if (suja && lida && !rodando) await sinc(); const at = sessao()?.at; larga(); clearTimeout(tm); tm = 0; nuvem = null; lida = false; versao = 0; poe(''); if (at) pede('/auth/v1/logout?scope=local', { metodo: 'POST', at }).catch(() => {}); },
    // apaga a conta e o progresso da nuvem. O do aparelho fica
    async apaga() { try { let quem = null; try { quem = localStorage.getItem('escorrega.quem'); } catch {} await com('/rest/v1/rpc/apagar_minha_conta', { metodo: 'POST', corpo: { p_quem: quem } }); larga(); clearTimeout(tm); tm = 0; nuvem = null; lida = false; versao = 0; try { localStorage.removeItem('escorrega.dono'); } catch {} poe('apagou'); return true; } catch { return false; } },
  };
}
