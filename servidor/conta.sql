-- Conta do Escorrega: guarda o progresso de quem entra com o Google. Colar no SQL Editor do Supabase e rodar. Pode rodar de novo sem perder nada.
create table if not exists public.progresso (
  usuario uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  dados jsonb not null,
  versao integer not null default 1 check (versao > 0),   -- sobe a cada gravação: dois aparelhos ao mesmo tempo não apagam um ao outro
  quando timestamptz not null default now(),
  constraint progresso_objeto check (jsonb_typeof(dados) = 'object'),
  constraint progresso_tamanho check (octet_length(dados::text) <= 40960)  -- 40 KB; o normal são uns 5
);
alter table public.progresso enable row level security;
revoke all on public.progresso from public, anon, authenticated;
grant select, insert, update on public.progresso to authenticated;

-- cada pessoa só enxerga e só muda a própria linha
drop policy if exists "ler o meu" on public.progresso;
drop policy if exists "criar o meu" on public.progresso;
drop policy if exists "mudar o meu" on public.progresso;
create policy "ler o meu" on public.progresso for select to authenticated using ((select auth.uid()) = usuario);
create policy "criar o meu" on public.progresso for insert to authenticated with check ((select auth.uid()) = usuario);
create policy "mudar o meu" on public.progresso for update to authenticated using ((select auth.uid()) = usuario) with check ((select auth.uid()) = usuario);

-- a data é sempre a do servidor
create or replace function public.progresso_hora() returns trigger language plpgsql set search_path = '' as $$ begin new.quando := now(); return new; end $$;
revoke all on function public.progresso_hora() from public, anon, authenticated;
drop trigger if exists progresso_hora on public.progresso;
create trigger progresso_hora before insert or update on public.progresso for each row execute function public.progresso_hora();

-- apaga a própria conta. O progresso vai junto (on delete cascade). p_quem é o código do aparelho no ranking, que só ele conhece
create or replace function public.apagar_minha_conta(p_quem uuid default null)
returns void language plpgsql security definer set search_path = '' as $$
declare eu uuid := auth.uid();
begin
  if eu is null then raise exception 'sem conta' using errcode = '42501'; end if;
  if p_quem is not null and to_regclass('public.corridas') is not null then execute 'delete from public.corridas where quem = $1' using p_quem; end if;
  delete from auth.users where id = eu;
end $$;
revoke all on function public.apagar_minha_conta(uuid) from public, anon;
grant execute on function public.apagar_minha_conta(uuid) to authenticated;
