// A loja do Escorrega. GET: está ligada? POST {item, quem}: abre a página do Stripe. POST {sessao, quem}: foi paga mesmo? O que comprou?
// O preço vem daqui, nunca do navegador. A única chave é STRIPE_SECRET_KEY, guardada nos segredos do Supabase.
import { createClient } from 'npm:@supabase/supabase-js@2';
const ITENS: Record<string, [string, string, number]> = {
  novato: ['Escorrega: Boas-vindas', '25.000 moedas e 30 diamantes', 590], fase10: ['Escorrega: Pacote da fase 10', '20.000 moedas e 300 diamantes', 1490],
  moedas500: ['Escorrega: 20.000 moedas', 'Moedas do jogo', 990], moedas1500: ['Escorrega: 45.000 moedas', 'Moedas do jogo', 1990], moedas4000: ['Escorrega: 100.000 moedas', 'Moedas do jogo', 3990],
  dimas300: ['Escorrega: 300 diamantes', 'Diamantes do jogo', 1990], dimas1000: ['Escorrega: 1.000 diamantes', 'Diamantes do jogo', 5490],
  passe: ['Escorrega: Passe Lendário', 'Conjunto da Lourdinha, conjunto da Sucateira e 5.000 moedas', 1990], passe_heroi: ['Escorrega: Passe Herói', 'Um conjunto de herói à escolha, 10.000 moedas e 150 diamantes', 3990],
};
const JOGO = 'https://escorrega.app/', K = Deno.env.get('STRIPE_SECRET_KEY') ?? '';
const cab = { 'Access-Control-Allow-Origin': new URL(JOGO).origin, 'Access-Control-Allow-Headers': 'content-type, apikey', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', Vary: 'Origin' };
const diz = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: cab });
const stripe = async (cam: string, corpo?: Record<string, string>) => { const r = await fetch('https://api.stripe.com/v1/' + cam, { method: corpo ? 'POST' : 'GET', headers: { Authorization: 'Bearer ' + K, ...(corpo ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}) }, body: corpo ? new URLSearchParams(corpo) : undefined }); const j = await r.json(); if (!r.ok) { console.error('stripe', r.status, j?.error?.code, String(j?.error?.message ?? '').match(/rak_\w+/g)?.join(' ') ?? ''); throw new Error('stripe'); } return j; };
// freio por endereço de internet (servidor/freio.sql). Se o banco não responder, a venda continua
const banco = () => createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
const cabe = async (r: Request, acao: string) => { try { const ip = r.headers.get('cf-connecting-ip') || (r.headers.get('x-forwarded-for') ?? '').split(',')[0], { data, error } = await banco().rpc('freio_loja', { p_ip: ip, p_acao: acao }); if (error) console.error('freio', error.code); return data !== false; } catch { return true; } };
Deno.serve(async r => {
  if (r.method === 'OPTIONS') return new Response(null, { headers: cab });
  if (r.method === 'GET') return diz({ ligada: /^(sk|rk)_live_/.test(K) });
  if (r.method !== 'POST' || !K) return diz({ erro: 'fechada' }, 503);
  if (Number(r.headers.get('content-length') ?? 0) > 2000) return diz({ erro: 'pedido' }, 413);
  const p = await r.json().catch(() => ({})), quem = String(p?.quem ?? ''); if (!/^[0-9a-f-]{36}$/i.test(quem)) return diz({ erro: 'pedido' }, 400);
  if (!await cabe(r, p.item ? 'abre' : 'confere')) return diz({ erro: 'devagar' }, 429);
  try {
    if (p.item) {
      const i = Object.hasOwn(ITENS, p.item) ? ITENS[p.item] : null; if (!i) return diz({ erro: 'pedido' }, 400);
      const s = await stripe('checkout/sessions', { mode: 'payment', client_reference_id: quem, 'metadata[item]': p.item, 'metadata[quem]': quem, 'payment_intent_data[metadata][item]': p.item, 'line_items[0][quantity]': '1', 'line_items[0][price_data][currency]': 'brl', 'line_items[0][price_data][unit_amount]': String(i[2]), 'line_items[0][price_data][product_data][name]': i[0], 'line_items[0][price_data][product_data][description]': i[1], success_url: JOGO + '?compra=ok', cancel_url: JOGO + '?compra=nao' });
      return diz({ url: s.url, sessao: s.id });
    }
    if (!/^cs_live_[A-Za-z0-9]{10,}$/.test(String(p.sessao ?? ''))) return diz({ erro: 'pedido' }, 400);
    const s = await stripe('checkout/sessions/' + p.sessao); if (s.metadata?.quem !== quem || !Object.hasOwn(ITENS, s.metadata?.item ?? '')) return diz({ erro: 'pedido' }, 400);
    if (s.payment_status !== 'paid') return diz({ pago: false, morta: s.status === 'expired' });
    const { error } = await banco().from('compras').upsert({ sessao: s.id, quem, item: s.metadata.item, centavos: s.amount_total ?? 0, moeda: s.currency ?? 'brl' }, { onConflict: 'sessao', ignoreDuplicates: true }); if (error) console.error('banco', error.code);
    return diz({ pago: true, item: s.metadata.item });
  } catch { return diz({ erro: 'stripe' }, 502); }
});
