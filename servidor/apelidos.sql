-- Apelidos do Escorrega: cada nome é de uma pessoa só. Colar no SQL Editor do Supabase depois de ranking.sql e conta.sql. Pode rodar de novo.
create table if not exists public.apelidos (
  chave text primary key,                      -- o nome sem maiúscula, acento, espaço nem sinal: "Zé_1", "ze 1" e "ZE1" são o mesmo
  apelido text not null, quem uuid not null,   -- quem: código sorteado no aparelho, que só ele conhece
  usuario uuid references auth.users (id) on delete cascade, quando timestamptz not null default now(), visto timestamptz not null default now()
);
alter table public.apelidos enable row level security; -- sem política: só as funções abaixo mexem
revoke all on public.apelidos from public, anon, authenticated;
create index if not exists apelidos_quem on public.apelidos (quem);
create index if not exists apelidos_usuario on public.apelidos (usuario);

create or replace function public.apelido_chave(p text) returns text language sql immutable set search_path = '' as $$
  select regexp_replace(translate(lower(normalize(coalesce(p, ''), nfc)), 'áàâãäåéèêëíìîïóòôõöúùûüçñýÿ', 'aaaaaaeeeeiiiiooooouuuucnyy'), '[ _.-]+', '', 'g')
$$;
revoke all on function public.apelido_chave(text) from public, anon, authenticated;

-- p_guarda falso: só pergunta. Verdadeiro: fica com o nome e solta o anterior. Responde 'ok', 'ocupado' ou 'ruim'
create or replace function public.apelido_pegar(p_quem uuid, p_apelido text, p_guarda boolean default true)
returns text language plpgsql security definer set search_path = '' as $$
declare v text := btrim(regexp_replace(normalize(coalesce(p_apelido, ''), nfc), '\s+', ' ', 'g')); c text := public.apelido_chave(p_apelido); eu uuid := auth.uid(); r public.apelidos;
begin
  if p_quem is null or char_length(v) not between 2 and 14 or v !~ '^[[:alnum:] _.-]+$' or char_length(c) < 2 then return 'ruim'; end if;
  if c in ('escorrega', 'admin', 'administrador', 'suporte', 'moderador', 'oficial', 'anonimo', 'anonymous', 'support') then return 'ocupado'; end if;
  if p_guarda then perform pg_advisory_xact_lock(738202, hashtext(c)); end if;
  select * into r from public.apelidos a where a.chave = c;
  -- nome de quem joga sem conta e some por 6 meses volta a ficar livre
  if found and r.quem <> p_quem and (r.usuario is null or eu is null or r.usuario <> eu) and not (r.usuario is null and r.visto < now() - interval '180 days') then return 'ocupado'; end if;
  if not p_guarda then return 'ok'; end if;
  delete from public.apelidos a where a.chave <> c and ((eu is not null and a.usuario = eu) or (a.quem = p_quem and (a.usuario is null or eu is null or a.usuario = eu)));
  insert into public.apelidos as a (chave, apelido, quem, usuario) values (c, v, p_quem, eu)
  on conflict (chave) do update set apelido = excluded.apelido, quem = excluded.quem, usuario = coalesce(excluded.usuario, case when a.quem = excluded.quem then a.usuario end), visto = now();
  return 'ok';
end $$;
revoke all on function public.apelido_pegar(uuid, text, boolean) from public;
grant execute on function public.apelido_pegar(uuid, text, boolean) to anon, authenticated;

-- o ranking não aceita mais o nome de outra pessoa
create or replace function public.registrar_corrida(p_quem uuid, p_apelido text, p_metros integer, p_dia date)
returns void language plpgsql security definer set search_path = '' as $$
declare v text := btrim(regexp_replace(p_apelido, '\s+', ' ', 'g')); n text;
begin
  if p_metros is null or p_metros not between 1 and 200000 then raise exception 'marca'; end if;
  if p_dia is null or p_dia not between current_date - 1 and current_date + 1 then raise exception 'dia'; end if;
  n := public.apelido_pegar(p_quem, v, true); if n <> 'ok' then raise exception '%', case when n = 'ocupado' then 'ocupado' else 'nome' end; end if;
  insert into public.corridas as c (quem, dia, apelido, metros) values (p_quem, p_dia, v, p_metros)
  on conflict (quem, dia) do update set apelido = excluded.apelido, metros = greatest(c.metros, excluded.metros), quando = now();
end $$;
revoke all on function public.registrar_corrida(uuid, text, integer, date) from public;
grant execute on function public.registrar_corrida(uuid, text, integer, date) to anon, authenticated;

-- apagar a conta apaga também o nome (o ligado à conta some sozinho; este é o do aparelho)
create or replace function public.apagar_minha_conta(p_quem uuid default null)
returns void language plpgsql security definer set search_path = '' as $$
declare eu uuid := auth.uid();
begin
  if eu is null then raise exception 'sem conta' using errcode = '42501'; end if;
  if p_quem is not null then delete from public.corridas where quem = p_quem; delete from public.apelidos a where a.quem = p_quem and (a.usuario is null or a.usuario = eu); end if;
  delete from auth.users where id = eu;
end $$;
revoke all on function public.apagar_minha_conta(uuid) from public, anon;
grant execute on function public.apagar_minha_conta(uuid) to authenticated;

-- quem já estava no ranking fica com o nome que usava
insert into public.apelidos (chave, apelido, quem) select distinct on (public.apelido_chave(c.apelido)) public.apelido_chave(c.apelido), c.apelido, c.quem from public.corridas c where char_length(public.apelido_chave(c.apelido)) >= 2 order by public.apelido_chave(c.apelido), c.quando on conflict do nothing;
