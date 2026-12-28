-- Proteção das compras e dos saldos. Rodar depois de compras.sql e conta.sql. Pode rodar de novo.
-- O que é pago só vale se existe compra. O saldo jogado tem teto por tempo de jogo. O código de outro aparelho mora aqui, e não no texto.
alter table public.compras add column if not exists usuario uuid references auth.users (id) on delete set null;
create index if not exists compras_usuario on public.compras (usuario);
create table if not exists public.aparelhos (quem uuid primary key, desde timestamptz not null default now());
create table if not exists public.direitos (quem uuid not null, sessao text not null references public.compras (sessao) on delete cascade, primary key (quem, sessao)); -- compra levada para outro aparelho pelo código
create table if not exists public.presentes (usuario uuid primary key references auth.users (id) on delete cascade, moedas integer not null default 0, dia integer not null default 0); -- dado pelo dono do jogo
create table if not exists public.codigos (codigo text primary key, quem uuid not null, dados jsonb not null, usos integer not null default 0, quando timestamptz not null default now());
create index if not exists codigos_quem on public.codigos (quem, quando);
do $$ declare t text; begin foreach t in array array['aparelhos','direitos','presentes','codigos'] loop execute format('alter table public.%I enable row level security', t); execute format('revoke all on public.%I from public, anon, authenticated', t); end loop; end $$;

create or replace function public.compras_de(p_quem uuid, p_usuario uuid) returns setof public.compras language sql stable security definer set search_path = '' as $$
  select c.* from public.compras c where not c.devolvida and (c.quem = p_quem or (p_usuario is not null and c.usuario = p_usuario) or exists (select 1 from public.direitos d where d.sessao = c.sessao and d.quem = p_quem))
$$;
revoke all on function public.compras_de(uuid, uuid) from public, anon, authenticated;

-- limpa um progresso: tira o que é pago e não foi comprado, e prende o saldo no teto
create or replace function public.limpa_progresso(p jsonb, p_quem uuid, p_usuario uuid, p_desde timestamptz) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare itens text[]; cm bigint := 0; cd bigint := 0; gm bigint := 0; gd bigint := 0; dias numeric; lm bigint; ld bigint; r jsonb := p; sm bigint := 0; sd bigint := 0; cof jsonb := '{}'; k text; v jsonb; a bigint[]; i int;
begin
  if jsonb_typeof(p) is distinct from 'object' then return '{}'::jsonb; end if;
  select coalesce(array_agg(c.item), '{}'), coalesce(sum(case c.item when 'novato' then 25000 when 'fase10' then 20000 when 'moedas500' then 20000 when 'moedas1500' then 45000 when 'moedas4000' then 100000 when 'passe' then 5000 when 'passe_heroi' then 10000 else 0 end), 0),
         coalesce(sum(case c.item when 'novato' then 30 when 'fase10' then 300 when 'dimas300' then 300 when 'dimas1000' then 1000 when 'passe_heroi' then 150 else 0 end), 0)
    into itens, cm, cd from public.compras_de(p_quem, p_usuario) c;
  select coalesce(max(g.moedas), 0), coalesce(max(g.dia), 0) into gm, gd from public.presentes g where g.usuario = p_usuario;
  if jsonb_typeof(p->'tem') = 'array' then
    r := jsonb_set(r, '{tem}', coalesce((select jsonb_agg(x) from jsonb_array_elements_text(p->'tem') x where (x not in ('passe', 'passe_heroi', 'novato', 'fase10') or x = any (itens)) and (x not in ('lourdinha', 'jangada') or 'passe' = any (itens))), '[]'::jsonb));
  end if;
  for k, v in select * from jsonb_each(case when jsonb_typeof(p->'cofre') = 'object' then p->'cofre' else '{}'::jsonb end) limit 80 loop
    if k !~ '^[a-z0-9]{8,12}$' or k = 'ajuste00' or jsonb_typeof(v) <> 'array' then continue; end if; a := array[0, 0, 0, 0]::bigint[];
    for i in 0..3 loop if jsonb_typeof(v->i) = 'number' then a[i + 1] := least(greatest(floor((v->>i)::numeric), 0), 2000000000)::bigint; end if; end loop;
    cof := cof || jsonb_build_object(k, to_jsonb(a)); sm := sm + a[1]; sd := sd + a[3];
  end loop;
  dias := greatest(extract(epoch from now() - coalesce(p_desde, now())) / 86400.0, 0);
  ld := 400 + floor(dias * 150) + cd + gd; lm := 150000 + floor(dias * 60000) + cm + gm + least(sd, ld) * 100;
  if sm > lm or sd > ld then cof := cof || jsonb_build_object('ajuste00', jsonb_build_array(0, greatest(sm - lm, 0), 0, greatest(sd - ld, 0))); end if;
  if cof <> '{}'::jsonb then r := jsonb_set(r, '{cofre}', cof); elsif (r->>'moedas') ~ '^\d{1,12}$' and (r->>'moedas')::bigint > lm then r := jsonb_set(r, '{moedas}', to_jsonb(lm)); end if;
  return r;
end $$;
revoke all on function public.limpa_progresso(jsonb, uuid, uuid, timestamptz) from public, anon, authenticated;

-- o dono do jogo testou com saldo de presente antes desta proteção: fica registrado
insert into public.presentes (usuario, moedas, dia) select usuario, 1100000, 110000 from public.progresso where (dados->>'moedas')::bigint > 900000 on conflict do nothing;

-- a conta passa pela mesma peneira a cada gravação
create or replace function public.progresso_hora() returns trigger language plpgsql security definer set search_path = '' as $$
begin new.quando := now(); new.dados := public.limpa_progresso(new.dados, null, new.usuario, (select u.created_at from auth.users u where u.id = new.usuario)); return new; end $$;
revoke all on function public.progresso_hora() from public, anon, authenticated;

-- ao abrir o jogo: registra o aparelho, junta as compras dele à conta e devolve o que está pago
create or replace function public.meus_direitos(p_quem uuid) returns text[] language plpgsql security definer set search_path = '' as $$
declare eu uuid := auth.uid();
begin
  if p_quem is null then return '{}'; end if; insert into public.aparelhos (quem) values (p_quem) on conflict do nothing;
  if eu is not null then update public.compras set usuario = eu where quem = p_quem and usuario is null; end if;
  return coalesce((select array_agg(distinct c.item) from public.compras_de(p_quem, eu) c), '{}');
end $$;
revoke all on function public.meus_direitos(uuid) from public; grant execute on function public.meus_direitos(uuid) to anon, authenticated;

create or replace function public.criar_codigo(p_quem uuid, p_dados jsonb) returns text language plpgsql security definer set search_path = '' as $$
declare c text; al text := '23456789ABCDEFGHJKMNPQRSTUVWXYZ'; b bytea; de timestamptz;
begin
  if p_quem is null or jsonb_typeof(p_dados) is distinct from 'object' or octet_length(p_dados::text) > 40960 then raise exception 'pedido' using errcode = '22023'; end if;
  if (select count(*) from public.codigos k where k.quem = p_quem and k.quando > now() - interval '1 day') >= 12 then raise exception 'muitos' using errcode = '54000'; end if;
  delete from public.codigos where quando < now() - interval '30 days';
  insert into public.aparelhos (quem) values (p_quem) on conflict do nothing; select a.desde into de from public.aparelhos a where a.quem = p_quem;
  b := extensions.gen_random_bytes(8); c := ''; for i in 0..7 loop c := c || substr(al, 1 + get_byte(b, i) % 31, 1); end loop;
  insert into public.codigos (codigo, quem, dados) values (c, p_quem, public.limpa_progresso(p_dados, p_quem, auth.uid(), de)); return c;
end $$;
revoke all on function public.criar_codigo(uuid, jsonb) from public; grant execute on function public.criar_codigo(uuid, jsonb) to anon, authenticated;

create table if not exists public.codigos_tentativas (quem uuid not null, quando timestamptz not null default now());
alter table public.codigos_tentativas enable row level security; revoke all on public.codigos_tentativas from public, anon, authenticated;
create index if not exists tentativas_quem on public.codigos_tentativas (quem, quando);
create or replace function public.abrir_codigo(p_quem uuid, p_codigo text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare k public.codigos; c text := upper(regexp_replace(coalesce(p_codigo, ''), '[^A-Za-z0-9]', '', 'g'));
begin
  if p_quem is null then raise exception 'pedido' using errcode = '22023'; end if;
  delete from public.codigos_tentativas where quando < now() - interval '1 hour';
  if (select count(*) from public.codigos_tentativas t where t.quem = p_quem) >= 12 or (select count(*) from public.codigos_tentativas) >= 600 then raise exception 'muitos' using errcode = '54000'; end if;
  insert into public.codigos_tentativas (quem) values (p_quem);
  select * into k from public.codigos x where x.codigo = c and x.quando > now() - interval '30 days' and x.usos < 5 for update; if not found then return null; end if;
  update public.codigos set usos = usos + 1 where codigo = c;
  insert into public.direitos (quem, sessao) select p_quem, d.sessao from public.compras_de(k.quem, null) d on conflict do nothing;
  insert into public.aparelhos (quem, desde) select p_quem, a.desde from public.aparelhos a where a.quem = k.quem on conflict (quem) do update set desde = least(public.aparelhos.desde, excluded.desde);
  return k.dados;
end $$;
revoke all on function public.abrir_codigo(uuid, text) from public; grant execute on function public.abrir_codigo(uuid, text) to anon, authenticated;
