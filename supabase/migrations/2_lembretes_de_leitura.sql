-- Lembretes de leitura do Verbum: um aviso por dia, só para quem ainda não leu.

-- Aparelhos que pediram lembrete. O app nunca lê nem grava aqui direto: só pelas funções abaixo.
create table public.lembretes (
  endpoint text primary key check (length(endpoint) <= 1000 and endpoint ~
    '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9-]+\.push\.apple\.com|[a-z0-9-]+\.notify\.windows\.com)/'),
  dono uuid not null references public.perfis(id) on delete cascade,
  p256dh text not null check (p256dh ~ '^[A-Za-z0-9_-]{87}$'),
  auth text not null check (auth ~ '^[A-Za-z0-9_-]{22}$'),
  hora smallint not null check (hora between 5 and 22),
  fuso text not null,
  ultimo_envio date
);
create index lembretes_dono on public.lembretes (dono);

-- Par de chaves que identifica o Verbum para o Google, a Apple e a Mozilla. A função "lembrar" cria sozinha.
create table public.push_chaves (
  id boolean primary key default true check (id),
  publica text not null,
  privada jsonb not null
);

alter table public.lembretes enable row level security;
alter table public.push_chaves enable row level security;
revoke all on public.lembretes, public.push_chaves from public, anon, authenticated;
grant select, delete on public.lembretes to service_role;
grant select, insert on public.push_chaves to service_role;

create function public.chave_lembrete() returns text
language sql stable security definer set search_path = '' as $$
  select publica from public.push_chaves;
$$;

create function public.salvar_lembrete(p_endpoint text, p_p256dh text, p_auth text, p_hora integer, p_fuso text) returns void
language plpgsql security definer set search_path = '' as $$
declare eu uuid := auth.uid(); t timestamp;
begin
  if eu is null then raise exception 'sem login'; end if;
  if not exists (select 1 from pg_catalog.pg_timezone_names where name = p_fuso) then p_fuso := 'America/Fortaleza'; end if;
  if (select count(*) from public.lembretes where dono = eu and endpoint <> p_endpoint) >= 10 then raise exception 'muitos aparelhos'; end if;
  t := now() at time zone p_fuso;
  -- Se a hora escolhida já passou hoje, o primeiro aviso fica para amanhã.
  insert into public.lembretes as l (endpoint, dono, p256dh, auth, hora, fuso, ultimo_envio)
  values (p_endpoint, eu, p_p256dh, p_auth, p_hora, p_fuso, case when extract(hour from t) >= p_hora then t::date end)
  on conflict (endpoint) do update set dono = excluded.dono, p256dh = excluded.p256dh, auth = excluded.auth, hora = excluded.hora, fuso = excluded.fuso,
    ultimo_envio = case when l.dono = excluded.dono and l.hora = excluded.hora then l.ultimo_envio else greatest(case when l.dono = excluded.dono then l.ultimo_envio end, excluded.ultimo_envio) end;
end $$;

create function public.apagar_lembrete(p_endpoint text) returns void
language sql security definer set search_path = '' as $$
  delete from public.lembretes where endpoint = p_endpoint and dono = auth.uid();
$$;

-- Escolhe quem avisar agora e já marca como avisado, tudo em um passo. Chamar de novo no mesmo dia não repete o aviso.
create function public.lembretes_devidos() returns table (endpoint text, p256dh text, auth text, nome text, ofensiva integer, dia date)
language sql security definer set search_path = '' as $$
  with alvo as (
    select l.endpoint, h.hoje, p.nome, case when p.vale_ate >= h.hoje then p.ofensiva else 0 end as ofensiva
    from public.lembretes l
    cross join lateral (select (now() at time zone l.fuso) as t, (now() at time zone l.fuso)::date as hoje) h
    join public.perfis p on p.id = l.dono
    join public.progresso g on g.id = l.dono
    where extract(hour from h.t) between l.hora and l.hora + 1        -- a hora escolhida, com uma de tolerância
      and (l.ultimo_envio is null or l.ultimo_envio < h.hoje)         -- um por dia
      and (p.ultimo_dia is null or p.ultimo_dia < h.hoje)             -- ainda não leu hoje
      and p.capitulos < 1189                                          -- ainda não terminou a Bíblia
      and g.dados->>'inicio' <> '' and g.dados->>'inicio' <= to_char(h.hoje, 'YYYY-MM-DD')  -- o plano já começou
    for update of l skip locked
  )
  update public.lembretes l set ultimo_envio = alvo.hoje from alvo where l.endpoint = alvo.endpoint
  returning l.endpoint, l.p256dh, l.auth, alvo.nome, alvo.ofensiva::integer, alvo.hoje;
$$;

-- Só o agendamento do próprio banco pode disparar o envio: ele manda esta senha, sorteada aqui e guardada no cofre.
select vault.create_secret(gen_random_uuid()::text || gen_random_uuid()::text, 'verbum_lembrar', 'Senha interna do envio de lembretes');
create function public.lembrar_autorizado(p_senha text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from vault.decrypted_secrets where name = 'verbum_lembrar' and decrypted_secret = p_senha);
$$;

revoke all on function public.lembrar_autorizado(text), public.chave_lembrete(), public.salvar_lembrete(text, text, text, integer, text), public.apagar_lembrete(text), public.lembretes_devidos() from public, anon, authenticated;
grant execute on function public.chave_lembrete(), public.salvar_lembrete(text, text, text, integer, text), public.apagar_lembrete(text) to authenticated;
grant execute on function public.lembretes_devidos(), public.lembrar_autorizado(text) to service_role;
