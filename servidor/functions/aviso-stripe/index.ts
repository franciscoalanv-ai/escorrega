// O Stripe avisa que pagou (ou que devolveu). Só vale com a assinatura dele.
import Stripe from 'npm:stripe@17'; import { createClient } from 'npm:@supabase/supabase-js@2';
Deno.serve(async r => {
  const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!); let e: Stripe.Event;
  try { e = await stripe.webhooks.constructEventAsync(await r.text(), r.headers.get('stripe-signature') ?? '', Deno.env.get('STRIPE_WEBHOOK_SECRET')!); } catch { return new Response('assinatura', { status: 400 }); }
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  if (e.type === 'checkout.session.completed' || e.type === 'checkout.session.async_payment_succeeded') { const s = e.data.object as Stripe.Checkout.Session; if (s.payment_status === 'paid' && s.metadata?.item) { const { error } = await db.from('compras').upsert({ sessao: s.id, quem: s.metadata.quem, item: s.metadata.item, centavos: s.amount_total ?? 0, moeda: s.currency ?? 'brl' }, { onConflict: 'sessao', ignoreDuplicates: true }); if (error) return new Response('banco', { status: 500 }); } }
  if (e.type === 'charge.refunded') { const c = e.data.object as Stripe.Charge, l = await stripe.checkout.sessions.list({ payment_intent: c.payment_intent as string, limit: 1 }); if (l.data[0]) { const { error } = await db.from('compras').update({ devolvida: true }).eq('sessao', l.data[0].id); if (error) return new Response('banco', { status: 500 }); } }
  return new Response('ok');
});
