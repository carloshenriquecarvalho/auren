-- ============================================================================
-- AUREN — Plano de Lançamento Estratégico (Schema Isolado)
-- ============================================================================
-- IMPORTANTE:
-- Este script é 100% isolado e NÃO altera nem interfere nas tabelas existentes
-- `public.consultores` e `public.vendas` (nem em suas triggers ou policies).
--
-- Clientes finais NÃO são criados no Supabase Auth (evitando conceder a role
-- `authenticated` em tabelas da outra aplicação). Em vez disso, clientes usam
-- acesso controlado por e-mail + código de acesso exclusivo com sessão via
-- token criptográfico e RPCs SECURITY DEFINER.
--
-- A equipe interna AUREN (Admin) utiliza o Supabase Auth (`authenticated`)
-- já existente no projeto para gerenciar clientes e liberar acessos.
-- ============================================================================

create extension if not exists pgcrypto with schema extensions;

-- ----------------------------------------------------------------------------
-- 1. Função de timestamp dedicada (isolada da outra aplicação)
-- ----------------------------------------------------------------------------
create or replace function public.auren_launch_set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 2. Tabela de Clientes Liberados pela AUREN
-- ----------------------------------------------------------------------------
create table if not exists public.auren_launch_clients (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  nome_cliente text not null,
  clinica_nome text,
  telefone text,
  consultor_nome text,
  numero_pedido text,
  equipamentos_slugs text[] not null default '{}',
  data_compra date,
  access_code_hash text not null,
  ativo boolean not null default true,
  ultimo_acesso_em timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint auren_launch_clients_email_lower check (email = lower(trim(email)))
);

create index if not exists auren_launch_clients_ativo_idx
  on public.auren_launch_clients (ativo);

create index if not exists auren_launch_clients_equipamentos_idx
  on public.auren_launch_clients using gin (equipamentos_slugs);

drop trigger if exists auren_launch_clients_updated_at on public.auren_launch_clients;
create trigger auren_launch_clients_updated_at
  before update on public.auren_launch_clients
  for each row execute function public.auren_launch_set_updated_at();

alter table public.auren_launch_clients enable row level security;

-- Somente usuários internos da equipe AUREN (Supabase Auth) podem gerenciar clientes
drop policy if exists "auren_launch_admin_all_clients" on public.auren_launch_clients;
create policy "auren_launch_admin_all_clients"
  on public.auren_launch_clients
  for all
  to authenticated
  using (true)
  with check (true);

-- ----------------------------------------------------------------------------
-- 3. Tabela de Sessões de Clientes (acesso exclusivo via RPC SECURITY DEFINER)
-- ----------------------------------------------------------------------------
create table if not exists public.auren_launch_sessions (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.auren_launch_clients(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists auren_launch_sessions_client_idx
  on public.auren_launch_sessions (client_id);

create index if not exists auren_launch_sessions_expires_idx
  on public.auren_launch_sessions (expires_at);

alter table public.auren_launch_sessions enable row level security;
-- Intencionalmente sem policies para anon/authenticated: leitura/escrita apenas via RPC.

-- ----------------------------------------------------------------------------
-- 4. Tabela de Planos de Lançamento Gerados
-- ----------------------------------------------------------------------------
create table if not exists public.auren_launch_plans (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.auren_launch_clients(id) on delete cascade,
  equipment_slug text not null,
  launch_date date,
  briefing_data jsonb not null default '{}'::jsonb,
  generated_plan jsonb not null default '{}'::jsonb,
  status text not null default 'generated',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (client_id, equipment_slug)
);

create index if not exists auren_launch_plans_client_idx
  on public.auren_launch_plans (client_id);

drop trigger if exists auren_launch_plans_updated_at on public.auren_launch_plans;
create trigger auren_launch_plans_updated_at
  before update on public.auren_launch_plans
  for each row execute function public.auren_launch_set_updated_at();

alter table public.auren_launch_plans enable row level security;

-- Equipe interna AUREN pode visualizar planos gerados para acompanhamento de sucesso do cliente
drop policy if exists "auren_launch_admin_select_plans" on public.auren_launch_plans;
create policy "auren_launch_admin_select_plans"
  on public.auren_launch_plans
  for select
  to authenticated
  using (true);

-- ----------------------------------------------------------------------------
-- 5. RPCs — Autenticação e Portal da Cliente (SECURITY DEFINER)
-- ----------------------------------------------------------------------------

-- 5.1 Login controlado da cliente (e-mail + código de acesso)
create or replace function public.auren_launch_login(
  p_email text,
  p_access_code text
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_email text := lower(trim(coalesce(p_email, '')));
  v_code text := upper(trim(coalesce(p_access_code, '')));
  v_client public.auren_launch_clients%rowtype;
  v_raw_token text;
  v_token_hash text;
  v_expires_at timestamptz := now() + interval '30 days';
begin
  if v_email = '' or v_code = '' then
    return jsonb_build_object('ok', false, 'error', 'Informe seu e-mail e código de acesso.');
  end if;

  select *
    into v_client
    from public.auren_launch_clients
   where email = v_email;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Acesso não localizado. Verifique o e-mail ou fale com seu consultor AUREN.');
  end if;

  if not v_client.ativo then
    return jsonb_build_object('ok', false, 'error', 'Seu acesso está temporariamente inativo. Fale com seu consultor AUREN.');
  end if;

  if v_client.access_code_hash <> crypt(v_code, v_client.access_code_hash) then
    return jsonb_build_object('ok', false, 'error', 'Código de acesso inválido. Confira o código enviado pela AUREN.');
  end if;

  -- Limpa sessões expiradas da cliente
  delete from public.auren_launch_sessions
   where client_id = v_client.id
     and expires_at <= now();

  v_raw_token := encode(gen_random_bytes(32), 'hex');
  v_token_hash := encode(digest(v_raw_token, 'sha256'), 'hex');

  insert into public.auren_launch_sessions (client_id, token_hash, expires_at)
  values (v_client.id, v_token_hash, v_expires_at);

  update public.auren_launch_clients
     set ultimo_acesso_em = now()
   where id = v_client.id;

  return jsonb_build_object(
    'ok', true,
    'token', v_raw_token,
    'expires_at', v_expires_at,
    'client', jsonb_build_object(
      'id', v_client.id,
      'email', v_client.email,
      'nome_cliente', v_client.nome_cliente,
      'clinica_nome', v_client.clinica_nome,
      'telefone', v_client.telefone,
      'consultor_nome', v_client.consultor_nome,
      'equipamentos_slugs', v_client.equipamentos_slugs,
      'data_compra', v_client.data_compra
    )
  );
end;
$$;

-- 5.2 Carregar dados do portal + planos salvos a partir do token de sessão
create or replace function public.auren_launch_get_portal(
  p_token text
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_token_hash text;
  v_client public.auren_launch_clients%rowtype;
  v_plans jsonb;
begin
  if coalesce(trim(p_token), '') = '' then
    return jsonb_build_object('ok', false, 'error', 'Sessão ausente.');
  end if;

  v_token_hash := encode(digest(trim(p_token), 'sha256'), 'hex');

  select c.*
    into v_client
    from public.auren_launch_sessions s
    join public.auren_launch_clients c on c.id = s.client_id
   where s.token_hash = v_token_hash
     and s.expires_at > now()
     and c.ativo = true;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Sessão inválida ou expirada.');
  end if;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'id', p.id,
        'equipment_slug', p.equipment_slug,
        'launch_date', p.launch_date,
        'briefing_data', p.briefing_data,
        'generated_plan', p.generated_plan,
        'status', p.status,
        'created_at', p.created_at,
        'updated_at', p.updated_at
      )
      order by p.updated_at desc
    ),
    '[]'::jsonb
  )
    into v_plans
    from public.auren_launch_plans p
   where p.client_id = v_client.id;

  return jsonb_build_object(
    'ok', true,
    'client', jsonb_build_object(
      'id', v_client.id,
      'email', v_client.email,
      'nome_cliente', v_client.nome_cliente,
      'clinica_nome', v_client.clinica_nome,
      'telefone', v_client.telefone,
      'consultor_nome', v_client.consultor_nome,
      'numero_pedido', v_client.numero_pedido,
      'equipamentos_slugs', v_client.equipamentos_slugs,
      'data_compra', v_client.data_compra
    ),
    'plans', v_plans
  );
end;
$$;

-- 5.3 Salvar / atualizar plano de lançamento da cliente autenticada
create or replace function public.auren_launch_save_plan(
  p_token text,
  p_equipment_slug text,
  p_launch_date date,
  p_briefing_data jsonb,
  p_generated_plan jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_token_hash text;
  v_client public.auren_launch_clients%rowtype;
  v_plan public.auren_launch_plans%rowtype;
begin
  if coalesce(trim(p_token), '') = '' then
    return jsonb_build_object('ok', false, 'error', 'Sessão ausente.');
  end if;

  v_token_hash := encode(digest(trim(p_token), 'sha256'), 'hex');

  select c.*
    into v_client
    from public.auren_launch_sessions s
    join public.auren_launch_clients c on c.id = s.client_id
   where s.token_hash = v_token_hash
     and s.expires_at > now()
     and c.ativo = true;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Sessão inválida ou expirada.');
  end if;

  if not (p_equipment_slug = any(v_client.equipamentos_slugs)) then
    return jsonb_build_object('ok', false, 'error', 'Equipamento não vinculado a este cadastro.');
  end if;

  insert into public.auren_launch_plans (
    client_id,
    equipment_slug,
    launch_date,
    briefing_data,
    generated_plan,
    status
  )
  values (
    v_client.id,
    p_equipment_slug,
    p_launch_date,
    coalesce(p_briefing_data, '{}'::jsonb),
    coalesce(p_generated_plan, '{}'::jsonb),
    'generated'
  )
  on conflict (client_id, equipment_slug) do update
    set launch_date = excluded.launch_date,
        briefing_data = excluded.briefing_data,
        generated_plan = excluded.generated_plan,
        status = 'generated',
        updated_at = now()
  returning * into v_plan;

  return jsonb_build_object(
    'ok', true,
    'plan', jsonb_build_object(
      'id', v_plan.id,
      'equipment_slug', v_plan.equipment_slug,
      'launch_date', v_plan.launch_date,
      'briefing_data', v_plan.briefing_data,
      'generated_plan', v_plan.generated_plan,
      'status', v_plan.status,
      'updated_at', v_plan.updated_at
    )
  );
end;
$$;

-- 5.4 Encerrar sessão da cliente
create or replace function public.auren_launch_logout(
  p_token text
)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_token_hash text;
begin
  if coalesce(trim(p_token), '') = '' then
    return;
  end if;
  v_token_hash := encode(digest(trim(p_token), 'sha256'), 'hex');
  delete from public.auren_launch_sessions where token_hash = v_token_hash;
end;
$$;

-- ----------------------------------------------------------------------------
-- 6. RPC — Gestão Administrativa (somente equipe autenticada no Supabase Auth)
-- ----------------------------------------------------------------------------
create or replace function public.auren_launch_admin_upsert_client(
  p_id uuid default null,
  p_email text default null,
  p_nome_cliente text default null,
  p_clinica_nome text default null,
  p_telefone text default null,
  p_consultor_nome text default null,
  p_numero_pedido text default null,
  p_equipamentos_slugs text[] default '{}',
  p_data_compra date default null,
  p_access_code text default null,
  p_ativo boolean default true
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_email text := lower(trim(coalesce(p_email, '')));
  v_code text := upper(trim(coalesce(p_access_code, '')));
  v_row public.auren_launch_clients%rowtype;
begin
  if auth.role() <> 'authenticated' then
    return jsonb_build_object('ok', false, 'error', 'Acesso restrito à equipe AUREN.');
  end if;

  if v_email = '' or coalesce(trim(p_nome_cliente), '') = '' then
    return jsonb_build_object('ok', false, 'error', 'E-mail e nome da cliente são obrigatórios.');
  end if;

  if p_id is null then
    if v_code = '' then
      return jsonb_build_object('ok', false, 'error', 'Informe um código de acesso para a nova cliente.');
    end if;

    insert into public.auren_launch_clients (
      email,
      nome_cliente,
      clinica_nome,
      telefone,
      consultor_nome,
      numero_pedido,
      equipamentos_slugs,
      data_compra,
      access_code_hash,
      ativo
    )
    values (
      v_email,
      trim(p_nome_cliente),
      nullif(trim(coalesce(p_clinica_nome, '')), ''),
      nullif(trim(coalesce(p_telefone, '')), ''),
      nullif(trim(coalesce(p_consultor_nome, '')), ''),
      nullif(trim(coalesce(p_numero_pedido, '')), ''),
      coalesce(p_equipamentos_slugs, '{}'),
      p_data_compra,
      crypt(v_code, gen_salt('bf')),
      coalesce(p_ativo, true)
    )
    returning * into v_row;
  else
    update public.auren_launch_clients
       set email = v_email,
           nome_cliente = trim(p_nome_cliente),
           clinica_nome = nullif(trim(coalesce(p_clinica_nome, '')), ''),
           telefone = nullif(trim(coalesce(p_telefone, '')), ''),
           consultor_nome = nullif(trim(coalesce(p_consultor_nome, '')), ''),
           numero_pedido = nullif(trim(coalesce(p_numero_pedido, '')), ''),
           equipamentos_slugs = coalesce(p_equipamentos_slugs, '{}'),
           data_compra = p_data_compra,
           access_code_hash = case when v_code <> '' then crypt(v_code, gen_salt('bf')) else access_code_hash end,
           ativo = coalesce(p_ativo, true)
     where id = p_id
     returning * into v_row;

    if not found then
      return jsonb_build_object('ok', false, 'error', 'Cliente não encontrado.');
    end if;
  end if;

  return jsonb_build_object(
    'ok', true,
    'client', jsonb_build_object(
      'id', v_row.id,
      'email', v_row.email,
      'nome_cliente', v_row.nome_cliente,
      'clinica_nome', v_row.clinica_nome,
      'telefone', v_row.telefone,
      'consultor_nome', v_row.consultor_nome,
      'numero_pedido', v_row.numero_pedido,
      'equipamentos_slugs', v_row.equipamentos_slugs,
      'data_compra', v_row.data_compra,
      'ativo', v_row.ativo,
      'ultimo_acesso_em', v_row.ultimo_acesso_em,
      'created_at', v_row.created_at
    )
  );
exception
  when unique_violation then
    return jsonb_build_object('ok', false, 'error', 'Já existe uma cliente cadastrada com este e-mail.');
end;
$$;

-- Permissões de execução das RPCs
grant execute on function public.auren_launch_login(text, text) to anon, authenticated;
grant execute on function public.auren_launch_get_portal(text) to anon, authenticated;
grant execute on function public.auren_launch_save_plan(text, text, date, jsonb, jsonb) to anon, authenticated;
grant execute on function public.auren_launch_logout(text) to anon, authenticated;
grant execute on function public.auren_launch_admin_upsert_client(uuid, text, text, text, text, text, text, text[], date, text, boolean) to authenticated;
