// Abre o pagamento no Stripe. O preço vem daqui, nunca do navegador.
import Stripe from 'npm:stripe@17';
const ITENS: Record<string, [string, number]> = {
  moedas500: ['Escorrega: 500 moedas', 990], moedas1500: ['Escorrega: 1.500 moedas', 1990], moedas4000: ['Escorrega: 4.000 moedas', 3990], passe: ['Escorrega: passe da temporada', 1990],
  carrinho: ['Escorrega: carrinho de mercado', 390], skate: ['Escorrega: skate', 590], pizza: ['Escorrega: pizza', 790], disco: ['Escorrega: disco voador', 990], foguete: ['Escorrega: foguete', 1490],
};
const JOGO = Deno.env.get('JOGO') ?? 'https://franciscoalanv-ai.github.io/escorrega/', ORIGEM = new URL(JOGO).origin;
const cab = { 'Access-Control-Allow-Origin': ORIGEM, 'Access-Control-Allow-Headers': 'content-type, apikey, authorization', 'Content-Type': 'application/json' };
Deno.serve(async r => {
  if (r.method === 'OPTIONS') return new Response(null, { headers: cab });
  const { item, quem } = await r.json().catch(() => ({})), i = Object.hasOwn(ITENS, item ?? '') ? ITENS[item] : null;
  if (!i || !/^[0-9a-f-]{36}$/i.test(quem ?? '')) return new Response('{"erro":"pedido"}', { status: 400, headers: cab });
  const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!);
  const s = await stripe.checkout.sessions.create({ mode: 'payment', locale: 'auto', client_reference_id: quem, metadata: { item, quem }, payment_intent_data: { metadata: { item, quem } }, line_items: [{ quantity: 1, price_data: { currency: 'brl', unit_amount: i[1], product_data: { name: i[0] } } }], success_url: `${JOGO}?compra=ok`, cancel_url: `${JOGO}?compra=nao` });
  return new Response(JSON.stringify({ url: s.url }), { headers: cab });
});
