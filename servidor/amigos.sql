-- Amigos do Escorrega: código de amigo, pedidos, ranking da semana, presente do dia e chamada para a sala. Rodar depois de apelidos.sql. Pode rodar de novo.
-- quem = segredo do aparelho, nunca sai daqui. O que um amigo vê do outro é só o código, o apelido, o personagem e os metros.
create table if not exists public.jogadores (
  quem uuid primary key, cod text not null unique, apelido text not null default 'Jogador', pers text not null default 'crianca', esc text not null default 'bacia', visto timestamptz not null default now()
);
create table if not exists public.semanas (quem uuid not null references public.jogadores (quem) on delete cascade, semana date not null, metros integer not null check (metros between 1 and 200000), primary key (quem, semana));
create table if not exists public.amigos (de uuid not null references public.jogadores (quem) on delete cascade, para uuid not null references public.jogadores (quem) on delete cascade, aceito boolean not null default false, quando timestamptz not null default now(), primary key (de, para), check (de <> para));
create index if not exists amigos_para on public.amigos (para);
create table if not exists public.mimos (de uuid not null references public.jogadores (quem) on delete cascade, para uuid not null references public.jogadores (quem) on delete cascade, dia date not null default (now() at time zone 'America/Fortaleza')::date, pego boolean not null default false, primary key (de, para, dia));
create index if not exists mimos_para on public.mimos (para) where not pego;
create table if not exists public.chamadas (de uuid not null references public.jogadores (quem) on delete cascade, para uuid not null references public.jogadores (quem) on delete cascade, sala text not null, quando timestamptz not null default now(), primary key (de, para));
do $$ declare t text; begin foreach t in array array['jogadores','semanas','amigos','mimos','chamadas'] loop execute format('alter table public.%I enable row level security', t); execute format('revoke all on public.%I from public, anon, authenticated', t); end loop; end $$; -- sem política: só as funções abaixo mexem

create or replace function public.semana_de(p timestamptz) returns date language sql immutable set search_path = '' as $$ select date_trunc('week', p at time zone 'America/Fortaleza')::date $$;
create or replace function public.sao_amigos(a uuid, b uuid) returns boolean language sql stable security definer set search_path = '' as $$ select exists (select 1 from public.amigos x where x.aceito and ((x.de = a and x.para = b) or (x.de = b and x.para = a))) $$;
create or replace function public.quem_de(p_cod text) returns uuid language sql stable security definer set search_path = '' as $$ select j.quem from public.jogadores j where j.cod = upper(regexp_replace(coalesce(p_cod, ''), '[^A-Za-z0-9]', '', 'g')) $$;
revoke all on function public.semana_de(timestamptz), public.sao_amigos(uuid, uuid), public.quem_de(text) from public, anon, authenticated;

-- diz quem eu sou, guarda a marca da semana e devolve tudo que a tela mostra
create or replace function public.amigos_eu(p_quem uuid, p_apelido text, p_pers text, p_esc text, p_metros integer default 0) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v text := btrim(regexp_replace(coalesce(p_apelido, ''), '\s+', ' ', 'g')); s date := public.semana_de(now()); c text; al text := '23456789ABCDEFGHJKMNPQRSTUVWXYZ'; b bytea; hoje date := (now() at time zone 'America/Fortaleza')::date;
begin
  if p_quem is null then raise exception 'quem' using errcode = '22023'; end if;
  if p_pers !~ '^[a-z_]{2,20}$' or p_esc !~ '^[a-z_]{2,20}$' then raise exception 'boneco' using errcode = '22023'; end if;
  if char_length(v) not between 2 and 14 or v !~ '^[[:alnum:] _.-]+$' or exists (select 1 from public.apelidos a where a.chave = public.apelido_chave(v) and a.quem <> p_quem and (a.usuario is null or a.usuario is distinct from auth.uid())) then v := null; end if; -- nome de outra pessoa não passa
  if not exists (select 1 from public.jogadores j where j.quem = p_quem) then
    loop b := extensions.gen_random_bytes(6); c := ''; for i in 0..5 loop c := c || substr(al, 1 + get_byte(b, i) % 31, 1); end loop;
      begin insert into public.jogadores (quem, cod) values (p_quem, c); exit; exception when unique_violation then if exists (select 1 from public.jogadores j where j.quem = p_quem) then exit; end if; end;
    end loop;
  end if;
  update public.jogadores j set apelido = coalesce(v, j.apelido), pers = p_pers, esc = p_esc, visto = now() where j.quem = p_quem;
  if p_metros between 1 and 200000 then insert into public.semanas as w (quem, semana, metros) values (p_quem, s, p_metros) on conflict (quem, semana) do update set metros = greatest(w.metros, excluded.metros); end if;
  delete from public.chamadas k where k.para = p_quem and k.quando < now() - interval '3 minutes';
  return (with g as (select case when x.de = p_quem then x.para else x.de end q from public.amigos x where x.aceito and p_quem in (x.de, x.para)),
    todos as (select q from g union all select p_quem),
    antes as (select w.quem from public.semanas w join todos t on t.q = w.quem where w.semana = s - 7 order by w.metros desc, w.quem limit 1)
  select jsonb_build_object('cod', (select j.cod from public.jogadores j where j.quem = p_quem), 'eu', coalesce((select w.metros from public.semanas w where w.quem = p_quem and w.semana = s), 0), 'coroa', exists (select 1 from antes a where a.quem = p_quem) and exists (select 1 from g),
    'fim', ceil(extract(epoch from ((s + 7)::timestamp at time zone 'America/Fortaleza') - now()))::integer,
    'amigos', coalesce((select jsonb_agg(jsonb_build_object('c', j.cod, 'a', j.apelido, 'p', j.pers, 'e', j.esc, 'on', j.visto > now() - interval '100 seconds', 'm', coalesce(w.metros, 0), 'coroa', exists (select 1 from antes a where a.quem = j.quem), 'dei', exists (select 1 from public.mimos m where m.de = p_quem and m.para = j.quem and m.dia = hoje)) order by coalesce(w.metros, 0) desc, j.apelido) from g join public.jogadores j on j.quem = g.q left join public.semanas w on w.quem = j.quem and w.semana = s), '[]'::jsonb),
    'pedidos', coalesce((select jsonb_agg(jsonb_build_object('c', j.cod, 'a', j.apelido, 'p', j.pers) order by x.quando) from public.amigos x join public.jogadores j on j.quem = x.de where x.para = p_quem and not x.aceito), '[]'::jsonb),
    'mimos', coalesce((select jsonb_agg(j.apelido) from public.mimos m join public.jogadores j on j.quem = m.de where m.para = p_quem and not m.pego), '[]'::jsonb),
    'chamada', (select jsonb_build_object('a', j.apelido, 'p', j.pers, 's', k.sala) from public.chamadas k join public.jogadores j on j.quem = k.de where k.para = p_quem and public.sao_amigos(k.de, p_quem) order by k.quando desc limit 1)));
end $$;

-- 'ok', 'amigo' (os dois pediram, ou já eram), 'nao' (código não existe), 'cheio'
create or replace function public.amigo_pede(p_quem uuid, p_cod text) returns text language plpgsql security definer set search_path = '' as $$
declare o uuid := public.quem_de(p_cod);
begin
  if not exists (select 1 from public.jogadores j where j.quem = p_quem) then return 'nao'; end if;
  if (select count(*) from public.amigos x where x.de = p_quem and x.quando > now() - interval '1 hour') >= 20 or (select count(*) from public.amigos x where p_quem in (x.de, x.para) and x.aceito) >= 50 then return 'cheio'; end if;
  if o is null or o = p_quem then return 'nao'; end if;
  if public.sao_amigos(p_quem, o) then return 'amigo'; end if;
  update public.amigos x set aceito = true where x.de = o and x.para = p_quem; if found then return 'amigo'; end if;
  if (select count(*) from public.amigos x where x.para = o and not x.aceito) >= 40 then return 'cheio'; end if;
  insert into public.amigos (de, para) values (p_quem, o) on conflict do nothing; return 'ok';
end $$;
create or replace function public.amigo_responde(p_quem uuid, p_cod text, p_sim boolean) returns void language plpgsql security definer set search_path = '' as $$
declare o uuid := public.quem_de(p_cod);
begin if p_sim then update public.amigos x set aceito = true where x.de = o and x.para = p_quem; else delete from public.amigos x where (x.de = o and x.para = p_quem) or (x.de = p_quem and x.para = o); end if; end $$;
-- um presente por amigo por dia. O jogo cria as moedas: quem dá não perde nada
create or replace function public.mimo_manda(p_quem uuid, p_cod text) returns boolean language plpgsql security definer set search_path = '' as $$
declare o uuid := public.quem_de(p_cod);
begin if o is null or not public.sao_amigos(p_quem, o) then return false; end if; insert into public.mimos (de, para) values (p_quem, o) on conflict do nothing; return found; end $$;
create or replace function public.mimo_pega(p_quem uuid) returns integer language plpgsql security definer set search_path = '' as $$
declare n integer;
begin delete from public.mimos m where m.pego and m.dia < current_date - 14; update public.mimos m set pego = true where m.para = p_quem and not m.pego; get diagnostics n = row_count; return least(n, 50); end $$;
create or replace function public.amigo_chama(p_quem uuid, p_cod text, p_sala text) returns boolean language plpgsql security definer set search_path = '' as $$
declare o uuid := public.quem_de(p_cod);
begin if o is null or p_sala !~ '^[A-Z]{4}$' or not public.sao_amigos(p_quem, o) then return false; end if; insert into public.chamadas as k (de, para, sala) values (p_quem, o, p_sala) on conflict (de, para) do update set sala = excluded.sala, quando = now(); return true; end $$;
create or replace function public.chamada_vista(p_quem uuid) returns void language sql security definer set search_path = '' as $$ delete from public.chamadas k where k.para = p_quem $$;
do $$ declare f text; begin foreach f in array array['amigos_eu(uuid,text,text,text,integer)','amigo_pede(uuid,text)','amigo_responde(uuid,text,boolean)','mimo_manda(uuid,text)','mimo_pega(uuid)','amigo_chama(uuid,text,text)','chamada_vista(uuid)'] loop execute 'revoke all on function public.' || f || ' from public'; execute 'grant execute on function public.' || f || ' to anon, authenticated'; end loop; end $$;

-- apagar a conta leva também a ficha de jogador, os amigos e os presentes
create or replace function public.apagar_minha_conta(p_quem uuid default null)
returns void language plpgsql security definer set search_path = '' as $$
declare eu uuid := auth.uid();
begin
  if eu is null then raise exception 'sem conta' using errcode = '42501'; end if;
  if p_quem is not null then delete from public.jogadores j where j.quem = p_quem; delete from public.corridas where quem = p_quem; delete from public.apelidos a where a.quem = p_quem and (a.usuario is null or a.usuario = eu); end if;
  delete from auth.users where id = eu;
end $$;
revoke all on function public.apagar_minha_conta(uuid) from public, anon;
grant execute on function public.apagar_minha_conta(uuid) to authenticated;
