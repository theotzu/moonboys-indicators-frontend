-- Documents the live moon-boys mailing list (applied as 20261213043736).
-- The table is private: row level security is on and there are no policies,
-- so anon and authenticated cannot read or write rows directly.
-- subscribe_mailing_list is the public write path.

create table if not exists public.mailing_list_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  source text not null default 'website',
  sources text[] not null default array['website']::text[],
  user_id uuid references auth.users (id) on delete set null,
  subscribed boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists mailing_list_subscribers_email_lower_idx
  on public.mailing_list_subscribers (lower(email));

alter table public.mailing_list_subscribers enable row level security;

revoke all on table public.mailing_list_subscribers from public, anon, authenticated;

create or replace function public.subscribe_mailing_list(
  p_email text,
  p_source text default 'website'
)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_email text := lower(trim(coalesce(p_email, '')));
  v_source text := coalesce(nullif(trim(p_source), ''), 'website');
  v_uid uuid := auth.uid();
begin
  if v_email = '' or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or length(v_email) > 320 then
    raise exception 'Invalid email address' using errcode = '22023';
  end if;

  insert into public.mailing_list_subscribers (email, source, sources, user_id, subscribed)
  values (v_email, v_source, array[v_source], v_uid, true)
  on conflict ((lower(email))) do update
  set
    subscribed = true,
    user_id = coalesce(public.mailing_list_subscribers.user_id, excluded.user_id),
    sources = case
      when v_source = any(public.mailing_list_subscribers.sources) then public.mailing_list_subscribers.sources
      else array_append(public.mailing_list_subscribers.sources, v_source)
    end,
    updated_at = now();

  return jsonb_build_object('ok', true, 'email', v_email, 'source', v_source);
end;
$function$;

revoke all on function public.subscribe_mailing_list(text, text) from public;
grant execute on function public.subscribe_mailing_list(text, text) to anon, authenticated, service_role;
