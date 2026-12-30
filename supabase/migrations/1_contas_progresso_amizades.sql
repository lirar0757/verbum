-- Base do Verbum: perfil, progresso e amizades. Cada pessoa só mexe no que é dela.

create table public.perfis (
  id uuid primary key references auth.users(id) on delete cascade,
  tag bigint not null unique check (tag between 100000 and 999999),
  nome text not null default '' check (char_length(nome) <= 30),
  avatar text not null default '' check (avatar in ('', 'm', 'f')),
  ofensiva integer not null default 0 check (ofensiva between 0 and 100000),
  melhor integer not null default 0 check (melhor between 0 and 100000),
  capitulos integer not null default 0 check (capitulos between 0 and 1189),
  ultimo_dia date,
  vale_ate date
);

create table public.progresso (
  id uuid primary key references auth.users(id) on delete cascade,
  dados jsonb not null check (pg_column_size(dados) < 2000000),
  versao integer not null default 1
);

create table public.amizades (
  id bigint generated always as identity primary key,
  de uuid not null references public.perfis(id) on delete cascade,
  para uuid not null references public.perfis(id) on delete cascade,
  para_tag bigint not null,
  aceita boolean not null default false,
  check (de <> para)
);
create unique index amizades_par on public.amizades (least(de, para), greatest(de, para));
create index amizades_de on public.amizades (de);
create index amizades_para on public.amizades (para);

-- Quem não entrou não acessa nada. Quem entrou recebe só o necessário, e as regras abaixo limitam às próprias linhas.
alter table public.perfis enable row level security;
alter table public.progresso enable row level security;
alter table public.amizades enable row level security;
revoke all on public.perfis, public.progresso, public.amizades from public, anon, authenticated;
grant select, update (nome, avatar, ofensiva, melhor, capitulos, ultimo_dia, vale_ate) on public.perfis to authenticated;
grant select, insert, update on public.progresso to authenticated;
grant select, delete on public.amizades to authenticated;

-- O perfil aparece para o dono, para quem recebeu um pedido dele e para os amigos.
create policy "ver perfis" on public.perfis for select to authenticated using (
  id = (select auth.uid())
  or exists (select 1 from public.amizades a where a.de = perfis.id and a.para = (select auth.uid()))
  or exists (select 1 from public.amizades a where a.para = perfis.id and a.de = (select auth.uid()) and a.aceita)
);
create policy "atualizar o próprio perfil" on public.perfis for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "ver o próprio progresso" on public.progresso for select to authenticated using (id = (select auth.uid()));
create policy "criar o próprio progresso" on public.progresso for insert to authenticated with check (id = (select auth.uid()));
create policy "salvar o próprio progresso" on public.progresso for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "ver as próprias amizades" on public.amizades for select to authenticated using ((select auth.uid()) = de or (select auth.uid()) = para);
create policy "desfazer amizade" on public.amizades for delete to authenticated using ((select auth.uid()) = de or (select auth.uid()) = para);

-- Toda conta nova ganha um perfil com uma TAG sorteada.
create function public.criar_perfil() returns trigger
language plpgsql security definer set search_path = '' as $$
declare n bigint;
begin
  for i in 1..100 loop
    n := 100000 + ('x' || substr(md5(gen_random_uuid()::text), 1, 8))::bit(32)::bigint % 900000;
    insert into public.perfis (id, tag) values (new.id, n) on conflict (tag) do nothing;
    if found then return new; end if;
  end loop;
  raise exception 'sem TAG livre';
end $$;
create trigger ao_criar_conta after insert on auth.users for each row execute function public.criar_perfil();

create function public.pedir_amizade(p_tag bigint) returns text
language plpgsql security definer set search_path = '' as $$
declare eu uuid := auth.uid(); outro uuid; a public.amizades;
begin
  if eu is null then raise exception 'sem login'; end if;
  select id into outro from public.perfis where tag = p_tag;
  if outro is null then return 'nao_existe'; end if;
  if outro = eu then return 'voce'; end if;
  select * into a from public.amizades where least(de, para) = least(eu, outro) and greatest(de, para) = greatest(eu, outro);
  if found then
    if a.aceita then return 'ja_amigos'; end if;
    if a.de = eu then return 'ja_enviado'; end if;
    update public.amizades set aceita = true where id = a.id;   -- os dois se adicionaram
    return 'aceito';
  end if;
  if (select count(*) from public.amizades where de = eu and not aceita) >= 50 then return 'muitos'; end if;
  insert into public.amizades (de, para, para_tag) values (eu, outro, p_tag);
  return 'enviado';
exception when unique_violation then return 'ja_enviado';
end $$;

create function public.aceitar_amizade(p_id bigint) returns boolean
language sql security definer set search_path = '' as $$
  with u as (update public.amizades set aceita = true where id = p_id and para = auth.uid() returning 1)
  select exists (select 1 from u);
$$;

create function public.apagar_conta() returns void
language sql security definer set search_path = '' as $$
  delete from auth.users where id = auth.uid();
$$;

revoke all on function public.criar_perfil(), public.pedir_amizade(bigint), public.aceitar_amizade(bigint), public.apagar_conta() from public, anon, authenticated;
grant execute on function public.pedir_amizade(bigint), public.aceitar_amizade(bigint), public.apagar_conta() to authenticated;
