-- Compras do Escorrega. Colar no SQL Editor do Supabase depois do ranking.sql e rodar uma vez.
create table if not exists public.compras (
  sessao text primary key, quem uuid not null, item text not null, centavos integer not null, moeda text not null, devolvida boolean not null default false, quando timestamptz not null default now()
);
alter table public.compras enable row level security; -- sem política: só o servidor escreve, ninguém lê direto
revoke all on public.compras from anon, authenticated;
create index if not exists compras_quem on public.compras (quem);

-- o jogo pergunta o que aquele código comprou. O código é sorteado no aparelho e serve também para recuperar compras em outro
create or replace function public.minhas_compras(p_quem uuid)
returns table (sessao text, item text) language sql stable security definer set search_path = '' as $$
  select c.sessao, c.item from public.compras c where c.quem = p_quem and not c.devolvida order by c.quando limit 200
$$;
revoke all on function public.minhas_compras(uuid) from public;
grant execute on function public.minhas_compras(uuid) to anon;
