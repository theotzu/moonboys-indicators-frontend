-- Zero G Syndicate free-mint whitelist.
--
-- Apply this on Supabase project moon-boys (ref depnhpqaeimbfioxsydb).
-- It does not change mailing_list_subscribers or subscribe_mailing_list.
--
-- After it runs, the API exposes join_zero_g_whitelist(p_address, p_source, p_email, p_website).
-- anon and authenticated may execute that function. They cannot read either table:
-- row level security is on and there is no select or insert policy. The function is
-- security definer, so it can insert while direct table access stays closed.
--
-- Uniqueness is case-insensitive on the address, matching mailing_list_subscribers
-- (unique index on lower(email), insert ... on conflict).
-- A second signup for the same address returns status "already". If that row has
-- no email yet and this call includes one, the email is filled in and the status
-- stays "already". An existing email is left as it is.
--
-- p_website is a honeypot. A non-blank value stores nothing and returns status
-- "joined", so a bot is not told it was ignored.
--
-- When the request carries a client IP, the function allows 8 calls per IP per
-- 10 minutes, then raises "Too many requests". Calls with no IP are not bucketed
-- together.

create table if not exists public.zero_g_whitelist (
  id uuid primary key default gen_random_uuid(),
  address text not null,
  source text not null,
  email text,
  created_at timestamptz not null default now(),
  constraint zero_g_whitelist_source_check check (source in ('connect', 'manual')),
  constraint zero_g_whitelist_address_check check (address ~ '^0x[0-9a-fA-F]{40}$'),
  constraint zero_g_whitelist_email_check check (
    email is null
    or (
      char_length(email) <= 320
      and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'
    )
  )
);

create unique index if not exists zero_g_whitelist_address_lower_idx
  on public.zero_g_whitelist (lower(address));

create table if not exists public.zero_g_whitelist_attempts (
  id bigint generated always as identity primary key,
  ip_hash text not null,
  created_at timestamptz not null default now()
);

create index if not exists zero_g_whitelist_attempts_ip_created_idx
  on public.zero_g_whitelist_attempts (ip_hash, created_at desc);

alter table public.zero_g_whitelist enable row level security;
alter table public.zero_g_whitelist_attempts enable row level security;

comment on table public.zero_g_whitelist is
  'Zero G Syndicate free-mint whitelist. Writes go through join_zero_g_whitelist. No public read.';

comment on table public.zero_g_whitelist_attempts is
  'Rate-limit buckets for join_zero_g_whitelist. Stores a hash of the client IP, not the address.';

create or replace function public.join_zero_g_whitelist(
  p_address text,
  p_source text,
  p_email text default null,
  p_website text default null
) returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  v_address text := btrim(coalesce(p_address, ''));
  v_source text := lower(btrim(coalesce(p_source, '')));
  v_email text := nullif(lower(btrim(coalesce(p_email, ''))), '');
  v_headers json;
  v_ip text := 'unknown';
  v_hash text;
  v_hits int;
  v_inserted uuid;
begin
  begin
    v_headers := nullif(current_setting('request.headers', true), '')::json;
  exception
    when others then
      v_headers := null;
  end;

  if v_headers is not null then
    v_ip := nullif(btrim(split_part(coalesce(v_headers->>'x-forwarded-for', ''), ',', 1)), '');
    if v_ip is null then
      v_ip := nullif(btrim(coalesce(v_headers->>'cf-connecting-ip', '')), '');
    end if;
    if v_ip is null then
      v_ip := nullif(btrim(coalesce(v_headers->>'x-real-ip', '')), '');
    end if;
    v_ip := coalesce(v_ip, 'unknown');
  end if;

  if v_ip <> 'unknown' then
    v_hash := md5(v_ip);
    select count(*)::int into v_hits
    from public.zero_g_whitelist_attempts
    where ip_hash = v_hash
      and created_at > now() - interval '10 minutes';

    if v_hits >= 8 then
      raise exception 'Too many requests' using errcode = 'P0001';
    end if;
  end if;

  if nullif(btrim(coalesce(p_website, '')), '') is not null then
    if v_hash is not null then
      insert into public.zero_g_whitelist_attempts (ip_hash) values (v_hash);
    end if;
    return jsonb_build_object('ok', true, 'status', 'joined');
  end if;

  if v_source not in ('connect', 'manual') then
    raise exception 'Invalid source' using errcode = '22023';
  end if;

  if char_length(v_address) <> 42 or v_address !~ '^0x[0-9a-fA-F]{40}$' then
    raise exception 'Invalid wallet address' using errcode = '22023';
  end if;

  if v_email is not null and (char_length(v_email) > 320 or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$') then
    raise exception 'Invalid email address' using errcode = '22023';
  end if;

  if v_hash is not null then
    insert into public.zero_g_whitelist_attempts (ip_hash) values (v_hash);
    if random() < 0.02 then
      delete from public.zero_g_whitelist_attempts
      where created_at < now() - interval '1 day';
    end if;
  end if;

  v_inserted := (
    with inserted as (
      insert into public.zero_g_whitelist (address, source, email)
      values (v_address, v_source, v_email)
      on conflict ((lower(address))) do nothing
      returning id
    )
    select id from inserted
  );

  if v_inserted is null then
    if v_email is not null then
      update public.zero_g_whitelist
      set email = v_email
      where lower(address) = lower(v_address)
        and email is null;
    end if;
    return jsonb_build_object('ok', true, 'status', 'already', 'address', v_address);
  end if;

  return jsonb_build_object('ok', true, 'status', 'joined', 'address', v_address);
end;
$$;

comment on function public.join_zero_g_whitelist(text, text, text, text) is
  'Join the Zero G Syndicate whitelist. Returns jsonb {ok, status: joined|already, address}. Public cannot read the table.';

revoke all on function public.join_zero_g_whitelist(text, text, text, text) from public;
grant execute on function public.join_zero_g_whitelist(text, text, text, text) to anon, authenticated, service_role;

notify pgrst, 'reload schema';
