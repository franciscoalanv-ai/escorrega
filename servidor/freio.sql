-- Freio e vigia. Rodar depois de todos os outros. Pode rodar de novo.
-- Limite de pedidos por endereço de internet, trava de marca impossível no ranking e um diário do que foi barrado.
-- O endereço nunca é guardado: vira um código embaralhado, que some em um dia.
create schema if not exists guarda; revoke all on schema guarda from public; grant usage on schema guarda to anon, authenticated, service_role;
create table if not exists guarda.sal (um boolean primary key default true check (um), v text not null default encode(extensions.gen_random_bytes(24), 'hex')); insert into guarda.sal default values on conflict do nothing;
create unlogged table if not exists guarda.contas (chave text not null, janela bigint not null, n integer not null default 1, quando timestamptz not null default now(), primary key (chave, janela));
create index if not exists contas_quando on guarda.contas (quando);
create table if not exists guarda.alertas (id bigint generated always as identity primary key, quando timestamptz not null default now(), tipo text not null, onde text not null, quem text not null, valor bigint);
create index if not exists alertas_quando on guarda.alertas (quando);
alter table guarda.sal enable row level security; alter table guarda.contas enable row level security; alter table guarda.alertas enable row level security;
revoke all on all tables in schema guarda from public, anon, authenticated, service_role;

create or replace function guarda.embaralha(p_ip text) returns text language plpgsql stable security definer set search_path = '' as $$
declare i inet; t text := left(coalesce(nullif(btrim(p_ip), ''), 'sem'), 60);
begin
  begin i := t::inet; if family(i) = 6 then t := network(set_masklen(i, 64))::text; else t := host(i); end if; exception when others then null; end; -- no IPv6 uma pessoa tem milhões de endereços: vale o bloco
  return left(encode(sha256(convert_to(t || (select s.v from guarda.sal s), 'utf8')), 'hex'), 24);
end $$;

-- conta mais um e diz se ainda cabe. No primeiro que passa do limite, anota no diário
create or replace function guarda.cabe(p_onde text, p_quem text, p_max integer, p_seg integer) returns boolean language plpgsql security definer set search_path = '' as $$
declare k integer;
begin
  insert into guarda.contas as c (chave, janela) values (p_onde || ':' || p_quem, floor(extract(epoch from now()) / p_seg)::bigint) on conflict (chave, janela) do update set n = c.n + 1, quando = now() returning c.n into k;
  if k = p_max then insert into guarda.alertas (tipo, onde, quem, valor) values ('limite', p_onde, p_quem, k); end if;
  if random() < .004 then delete from guarda.contas where quando < now() - interval '1 day'; delete from guarda.alertas where quando < now() - interval '90 days'; end if;
  return k <= p_max;
end $$;

-- roda antes de cada pedido à API. Se o próprio freio falhar, o jogo continua
create or replace function guarda.porta() returns void language plpgsql security definer set search_path = '' as $$
declare m text := current_setting('request.method', true); h json; fn text; q text; ok boolean := true; l integer;
begin
  if m is null or m in ('GET', 'HEAD', 'OPTIONS') or current_setting('transaction_read_only') = 'on' or current_setting('role', true) = 'service_role' then return; end if;
  begin
    h := nullif(current_setting('request.headers', true), '')::json; fn := coalesce(substring(current_setting('request.path', true) from '([a-z_]+)/?$'), 'outro');
    q := guarda.embaralha(coalesce(nullif(h->>'cf-connecting-ip', ''), split_part(h->>'x-forwarded-for', ',', 1)));
    l := case fn when 'registrar_corrida' then 60 when 'criar_codigo' then 40 when 'abrir_codigo' then 40 when 'amigo_pede' then 80 when 'amigo_responde' then 200 when 'mimo_manda' then 200 when 'apelido_pegar' then 200 when 'meus_direitos' then 400 when 'apagar_minha_conta' then 10 when 'sala_entrar' then 400 end;
    ok := guarda.cabe('tudo', q, 1500, 60); if ok and l is not null then ok := guarda.cabe(fn, q, l, 600); end if;
  exception when others then ok := true; end;
  if not ok then raise sqlstate 'PGRST' using message = json_build_object('code', '429', 'message', 'devagar')::text, detail = json_build_object('status', 429, 'headers', json_build_object('Retry-After', '60'))::text; end if;
end $$;

-- a loja (Edge Function) pergunta por aqui. Só a chave de serviço chama
create or replace function public.freio_loja(p_ip text, p_acao text) returns boolean language sql security definer set search_path = '' as $$ select guarda.cabe('loja_' || case when p_acao = 'abre' then 'abre' else 'confere' end, guarda.embaralha(p_ip), case when p_acao = 'abre' then 20 else 120 end, 600) $$;

-- dava tempo de descer isso tudo? 160 m por segundo, sem parar, desde a última marca (ou desde que o aparelho apareceu)
create or replace function guarda.crivel(p_quem uuid, p_metros integer, p_antes timestamptz, p_onde text) returns boolean language plpgsql security definer set search_path = '' as $$
declare d timestamptz; seg numeric;
begin
  select a.desde into d from public.aparelhos a where a.quem = p_quem; insert into public.aparelhos (quem) values (p_quem) on conflict do nothing;
  seg := extract(epoch from now() - greatest(coalesce(d, now() - interval '60 seconds'), coalesce(p_antes, '-infinity'::timestamptz)));
  if p_metros <= 1500 + seg * 160 then return true; end if;
  insert into guarda.alertas (tipo, onde, quem, valor) values ('marca impossível', p_onde, left(encode(sha256(convert_to(p_quem::text, 'utf8')), 'hex'), 24), p_metros); return false;
end $$;

create or replace function public.registrar_corrida(p_quem uuid, p_apelido text, p_metros integer, p_dia date) returns void language plpgsql security definer set search_path = '' as $$
declare v text := btrim(regexp_replace(p_apelido, '\s+', ' ', 'g')); n text; a public.corridas;
begin
  if p_quem is null then raise exception 'quem'; end if;
  if p_metros is null or p_metros not between 1 and 200000 then raise exception 'marca'; end if;
  if p_dia is null or p_dia not between current_date - 1 and current_date + 1 then raise exception 'dia'; end if;
  n := public.apelido_pegar(p_quem, v, true); if n <> 'ok' then raise exception '%', case when n = 'ocupado' then 'ocupado' else 'nome' end; end if;
  select * into a from public.corridas c where c.quem = p_quem order by c.quando desc limit 1;
  if p_metros > coalesce((select c.metros from public.corridas c where c.quem = p_quem and c.dia = p_dia), 0) and not guarda.crivel(p_quem, p_metros, a.quando, 'ranking') then return; end if; -- não entra, e quem tentou não recebe pista
  insert into public.corridas as c (quem, dia, apelido, metros) values (p_quem, p_dia, v, p_metros)
  on conflict (quem, dia) do update set apelido = excluded.apelido, metros = greatest(c.metros, excluded.metros), quando = case when excluded.metros > c.metros then now() else c.quando end;
end $$;

-- a melhor descida da semana, que os amigos veem, passa pela mesma trava
create or replace function guarda.semana_confere() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and new.metros <= old.metros then return new; end if;
  if guarda.crivel(new.quem, new.metros, null, 'semana') then return new; end if; if tg_op = 'UPDATE' then new.metros := old.metros; return new; end if; return null;
end $$;
create or replace trigger semana_confere before insert or update on public.semanas for each row execute function guarda.semana_confere();

-- o código tem 31^8 combinações: o limite que vale agora é por endereço. O geral era baixo e deixava um engraçadinho travar os outros
create or replace function public.abrir_codigo(p_quem uuid, p_codigo text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare k public.codigos; c text := upper(regexp_replace(coalesce(p_codigo, ''), '[^A-Za-z0-9]', '', 'g'));
begin
  if p_quem is null then raise exception 'pedido' using errcode = '22023'; end if;
  delete from public.codigos_tentativas where quando < now() - interval '1 hour';
  if (select count(*) from public.codigos_tentativas t where t.quem = p_quem) >= 12 or (select count(*) from public.codigos_tentativas) >= 20000 then raise exception 'muitos' using errcode = '54000'; end if;
  insert into public.codigos_tentativas (quem) values (p_quem);
  select * into k from public.codigos x where x.codigo = c and x.quando > now() - interval '30 days' and x.usos < 5 for update; if not found then return null; end if;
  update public.codigos set usos = usos + 1 where codigo = c;
  insert into public.direitos (quem, sessao) select p_quem, d.sessao from public.compras_de(k.quem, null) d on conflict do nothing;
  insert into public.aparelhos (quem, desde) select p_quem, a.desde from public.aparelhos a where a.quem = k.quem on conflict (quem) do update set desde = least(public.aparelhos.desde, excluded.desde);
  return k.dados;
end $$;

-- quem pode chamar o quê. Daqui para a frente, nada novo nasce aberto
revoke all on all functions in schema guarda from public, anon, authenticated, service_role; grant execute on function guarda.porta() to anon, authenticated, service_role;
revoke all on function public.freio_loja(text, text) from public, anon, authenticated; grant execute on function public.freio_loja(text, text) to service_role;
alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on sequences from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on functions from anon, authenticated;
alter default privileges for role postgres revoke execute on functions from public;
alter role authenticator set pgrst.db_pre_request = 'guarda.porta'; notify pgrst, 'reload config';
