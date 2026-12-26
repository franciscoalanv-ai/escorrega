-- Ranking mundial do Escorrega. Colar no SQL Editor do Supabase e rodar uma vez.
create table if not exists public.corridas (
  quem uuid not null, dia date not null, apelido text not null, metros integer not null, quando timestamptz not null default now(),
  primary key (quem, dia)
);
alter table public.corridas enable row level security; -- sem política nenhuma: ninguém lê nem grava direto na tabela
revoke all on public.corridas from anon, authenticated;
create index if not exists corridas_dia on public.corridas (dia, metros desc);

-- grava só a melhor marca da pessoa no dia, e recusa o que é impossível
create or replace function public.registrar_corrida(p_quem uuid, p_apelido text, p_metros integer, p_dia date)
returns void language plpgsql security definer set search_path = '' as $$
declare v text := btrim(regexp_replace(p_apelido, '\s+', ' ', 'g'));
begin
  if v is null or char_length(v) not between 2 and 14 or v !~ '^[[:alnum:] _.-]+$' then raise exception 'nome'; end if;
  if p_metros is null or p_metros not between 1 and 200000 then raise exception 'marca'; end if;
  if p_dia is null or p_dia not between current_date - 1 and current_date + 1 then raise exception 'dia'; end if;
  insert into public.corridas as c (quem, dia, apelido, metros) values (p_quem, p_dia, v, p_metros)
  on conflict (quem, dia) do update set apelido = excluded.apelido, metros = greatest(c.metros, excluded.metros), quando = now();
end $$;

-- p_dia vazio: melhores de todos os tempos, uma linha por pessoa
create or replace function public.ver_ranking(p_quem uuid, p_dia date default null)
returns table (apelido text, metros integer, eu boolean) language sql stable security definer set search_path = '' as $$
  select t.apelido, t.metros, t.quem = p_quem from (
    select distinct on (c.quem) c.quem, c.apelido, c.metros from public.corridas c where p_dia is null or c.dia = p_dia order by c.quem, c.metros desc
  ) t order by t.metros desc limit 50
$$;
revoke all on function public.registrar_corrida(uuid, text, integer, date), public.ver_ranking(uuid, date) from public;
grant execute on function public.registrar_corrida(uuid, text, integer, date), public.ver_ranking(uuid, date) to anon;
