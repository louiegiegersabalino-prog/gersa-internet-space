-- Platform-wide monthly AI spend guard.
-- All member traffic shares one monthly ceiling. Reservations are deliberately
-- conservative and are not refunded on provider failure, avoiding accidental
-- overspend when an upstream request outcome is uncertain.
create table if not exists public.ai_platform_spend_state (
  singleton boolean primary key default true check (singleton),
  period_start timestamptz not null,
  monthly_cap_micro_usd bigint not null check (monthly_cap_micro_usd > 0),
  reserved_micro_usd bigint not null default 0 check (reserved_micro_usd >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.ai_platform_spend_events (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users(id) on delete set null,
  capability text not null check (char_length(capability) between 1 and 80),
  provider text not null check (char_length(provider) between 1 and 80),
  model text not null check (char_length(model) between 1 and 160),
  reserved_micro_usd bigint not null check (reserved_micro_usd > 0),
  period_start timestamptz not null,
  created_at timestamptz not null default now()
);

alter table public.ai_platform_spend_state enable row level security;
alter table public.ai_platform_spend_events enable row level security;
revoke all on table public.ai_platform_spend_state from public, anon, authenticated;
revoke all on table public.ai_platform_spend_events from public, anon, authenticated;
grant all on table public.ai_platform_spend_state to service_role;
grant all on table public.ai_platform_spend_events to service_role;
grant usage, select on sequence public.ai_platform_spend_events_id_seq to service_role;

create or replace function public.reserve_ai_platform_spend(
  p_user_id uuid,
  p_capability text,
  p_provider text,
  p_model text,
  p_reserved_micro_usd bigint,
  p_monthly_cap_micro_usd bigint
)
returns table (allowed boolean, reserved_micro_usd bigint, remaining_micro_usd bigint, period_start timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_now timestamptz := clock_timestamp();
  v_period_start timestamptz := date_trunc('month', v_now at time zone 'utc') at time zone 'utc';
  v_state public.ai_platform_spend_state%rowtype;
  v_cap bigint;
begin
  if auth.role() <> 'service_role' then
    raise exception 'Service role required';
  end if;
  if p_user_id is null
    or p_reserved_micro_usd is null or p_reserved_micro_usd <= 0
    or p_monthly_cap_micro_usd is null or p_monthly_cap_micro_usd <= 0
    or p_capability is null or length(p_capability) not between 1 and 80
    or p_provider is null or length(p_provider) not between 1 and 80
    or p_model is null or length(p_model) not between 1 and 160 then
    raise exception 'Invalid spend reservation';
  end if;

  insert into public.ai_platform_spend_state (
    singleton, period_start, monthly_cap_micro_usd, reserved_micro_usd
  ) values (true, v_period_start, p_monthly_cap_micro_usd, 0)
  on conflict (singleton) do nothing;

  select * into v_state
  from public.ai_platform_spend_state
  where singleton = true
  for update;

  if v_state.period_start <> v_period_start then
    v_state.period_start := v_period_start;
    v_state.monthly_cap_micro_usd := p_monthly_cap_micro_usd;
    v_state.reserved_micro_usd := 0;
  else
    -- A runtime configuration change may lower the cap immediately, but may
    -- never silently raise the ceiling during an active monthly period.
    v_state.monthly_cap_micro_usd := least(v_state.monthly_cap_micro_usd, p_monthly_cap_micro_usd);
  end if;

  v_cap := v_state.monthly_cap_micro_usd;
  if v_state.reserved_micro_usd + p_reserved_micro_usd > v_cap then
    update public.ai_platform_spend_state
      set period_start = v_state.period_start,
          monthly_cap_micro_usd = v_cap,
          reserved_micro_usd = v_state.reserved_micro_usd,
          updated_at = v_now
      where singleton = true;
    return query select false, p_reserved_micro_usd,
      greatest(0, v_cap - v_state.reserved_micro_usd), v_state.period_start;
    return;
  end if;

  v_state.reserved_micro_usd := v_state.reserved_micro_usd + p_reserved_micro_usd;
  insert into public.ai_platform_spend_events (
    user_id, capability, provider, model, reserved_micro_usd, period_start
  ) values (
    p_user_id, p_capability, p_provider, p_model, p_reserved_micro_usd, v_period_start
  );

  update public.ai_platform_spend_state
    set period_start = v_period_start,
        monthly_cap_micro_usd = v_cap,
        reserved_micro_usd = v_state.reserved_micro_usd,
        updated_at = v_now
    where singleton = true;

  return query select true, p_reserved_micro_usd,
    greatest(0, v_cap - v_state.reserved_micro_usd), v_period_start;
end;
$$;

revoke all on function public.reserve_ai_platform_spend(uuid, text, text, text, bigint, bigint)
  from public, anon, authenticated;
grant execute on function public.reserve_ai_platform_spend(uuid, text, text, text, bigint, bigint)
  to service_role;

comment on table public.ai_platform_spend_state is
  'Single platform-wide monthly worst-case AI cost reservation ceiling. Service role only.';
comment on table public.ai_platform_spend_events is
  'Append-only platform-wide worst-case cost reservations by authenticated member and provider.';
