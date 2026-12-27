-- Multiplayer do Escorrega: junta 5 pessoas e marca a mesma largada. A corrida em si passa pelo Realtime, não pelo banco.
create table if not exists public.salas (
  id uuid primary key default gen_random_uuid(), codigo text unique, semente integer not null default (random() * 2000000000)::integer,
  estado text not null default 'espera' check (estado in ('espera', 'valendo')), criada timestamptz not null default now(), comeca timestamptz
);
create table if not exists public.vagas (
  sala uuid not null references public.salas (id) on delete cascade, lugar smallint not null check (lugar between 0 and 4), quem uuid not null,
  apelido text not null, pers text not null, esc text not null, pronto boolean not null default false, visto timestamptz not null default now(),
  primary key (sala, lugar), unique (sala, quem)
);
alter table public.salas enable row level security; alter table public.vagas enable row level security; -- sem política: só as funções abaixo mexem
revoke all on public.salas, public.vagas from anon, authenticated;
create index if not exists vagas_quem on public.vagas (quem);

-- o que o jogo recebe: nunca o código secreto (quem) de outra pessoa
create or replace function public.sala_json(p_sala uuid, p_quem uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('sala', s.id, 'codigo', s.codigo, 'semente', s.semente, 'estado', s.estado,
    'falta', case when s.comeca is null then null else (extract(epoch from s.comeca - clock_timestamp()) * 1000)::integer end,
    'eu', (select v.lugar from public.vagas v where v.sala = s.id and v.quem = p_quem),
    'vagas', coalesce((select jsonb_agg(jsonb_build_object('l', v.lugar, 'a', v.apelido, 'p', v.pers, 'e', v.esc, 'r', v.pronto) order by v.lugar) from public.vagas v where v.sala = s.id), '[]'::jsonb))
  from public.salas s where s.id = p_sala
$$;
revoke all on function public.sala_json(uuid, uuid) from public, anon, authenticated;

-- p_codigo vazio: fila de todo mundo. 'novo': sala fechada com código. Outro: entra na sala daquele código
create or replace function public.sala_entrar(p_quem uuid, p_apelido text, p_pers text, p_esc text, p_codigo text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v text := btrim(regexp_replace(coalesce(p_apelido, ''), '\s+', ' ', 'g')); s uuid; n smallint; c text := upper(nullif(btrim(p_codigo), ''));
begin
  if p_quem is null then raise exception 'quem'; end if;
  if char_length(v) not between 2 and 14 or v !~ '^[[:alnum:] _.-]+$' then raise exception 'nome'; end if;
  if p_pers !~ '^[a-z_]{2,20}$' or p_esc !~ '^[a-z_]{2,20}$' then raise exception 'boneco'; end if;
  perform pg_advisory_xact_lock(738201);   -- uma entrada por vez: ninguém fica com a mesma vaga
  delete from public.salas x where x.comeca < now() - interval '30 minutes' or x.criada < now() - interval '3 hours';
  delete from public.vagas g using public.salas x where x.id = g.sala and x.estado = 'espera' and (g.quem = p_quem or g.visto < now() - interval '9 seconds');
  delete from public.salas x where x.estado = 'espera' and x.criada < now() - interval '1 minute' and not exists (select 1 from public.vagas g where g.sala = x.id);
  if c = 'NOVO' then
    loop
      select string_agg(substr('ABCDEFGHJKMNPQRSTUVWXYZ', 1 + floor(random() * 23)::integer, 1), '') into c from generate_series(1, 4);
      begin insert into public.salas (codigo) values (c) returning id into s; exit; exception when unique_violation then end;
    end loop;
  elsif c is not null then
    select x.id into s from public.salas x where x.codigo = c and x.estado = 'espera' and (select count(*) from public.vagas g where g.sala = x.id) < 5 for update;
    if s is null then raise exception 'sala'; end if;
  else
    select x.id into s from public.salas x where x.codigo is null and x.estado = 'espera' and (select count(*) from public.vagas g where g.sala = x.id) < 5
      order by (select count(*) from public.vagas g where g.sala = x.id) desc, x.criada limit 1 for update;
    if s is null then insert into public.salas default values returning id into s; end if;
  end if;
  select min(k) into n from generate_series(0, 4) k where not exists (select 1 from public.vagas g where g.sala = s and g.lugar = k);
  insert into public.vagas (sala, lugar, quem, apelido, pers, esc) values (s, n, p_quem, v, p_pers, p_esc);
  return public.sala_json(s, p_quem);
end $$;

-- chamada a cada segundo e meio por quem espera: diz "ainda estou aqui" e pergunta se já vai. Larga com 5, ou quando todo mundo aceitou robôs nas vagas que faltam
create or replace function public.sala_ver(p_sala uuid, p_quem uuid, p_pronto boolean default false)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare e text; t integer; q integer;
begin
  select x.estado into e from public.salas x where x.id = p_sala for update;
  if e is null then return null; end if;
  update public.vagas g set visto = now(), pronto = coalesce(p_pronto, false) where g.sala = p_sala and g.quem = p_quem;
  if not found then return null; end if;
  if e = 'espera' then
    delete from public.vagas g where g.sala = p_sala and g.visto < now() - interval '9 seconds';
    select count(*), count(*) filter (where g.pronto) into t, q from public.vagas g where g.sala = p_sala;
    if t = 5 or t = q then update public.salas x set estado = 'valendo', comeca = clock_timestamp() + interval '6 seconds' where x.id = p_sala; end if;
  end if;
  return public.sala_json(p_sala, p_quem);
end $$;

create or replace function public.sala_sair(p_sala uuid, p_quem uuid) returns void language sql security definer set search_path = '' as $$
  delete from public.vagas g using public.salas x where x.id = g.sala and x.estado = 'espera' and g.sala = p_sala and g.quem = p_quem
$$;
revoke all on function public.sala_entrar(uuid, text, text, text, text), public.sala_ver(uuid, uuid, boolean), public.sala_sair(uuid, uuid) from public;
grant execute on function public.sala_entrar(uuid, text, text, text, text), public.sala_ver(uuid, uuid, boolean), public.sala_sair(uuid, uuid) to anon;
