-- BEJÚ site_leads v1 (applied live 12-13). Additive and idempotent; one transaction.
-- Collects the email a visitor types into the free-chapter forms on Dr. Judy's HCW site (site = 'hcw').
-- The browser uses the PUBLIC anon key: it may INSERT only, never read / change / delete. Founders (public.is_admin()) may read.
-- Also: a DB-side flood throttle (trigger + private counter table), so a script holding the public key cannot fill the table.
-- Does NOT touch any other table, function or policy.
begin;

create table if not exists public.site_leads (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  site        text not null,
  form        text not null,
  email       text not null check (char_length(email) <= 254 and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
                  -- A leading + or - is a legal address (+tag@, -x@) and is stored as typed. Formula injection is handled at EXPORT: prefix any cell starting with = + - @ tab or CR with an apostrophe.
  email_key   text generated always as (lower(email)) stored,   -- one row per address per form, any letter case
  page        text check (page is null or char_length(page) <= 300),
  referrer    text check (referrer is null or char_length(referrer) <= 300),
  consent     boolean not null,
  user_agent  text check (user_agent is null or char_length(user_agent) <= 300),
  request_count     int not null default 1,        -- how many times this address asked (bumped by the trigger, anon cannot touch it)
  last_requested_at timestamptz not null default now(),
  unique (site, form, email_key)
);

-- Patch for a table created by an earlier version of this file (idempotent).
alter table public.site_leads add column if not exists request_count int not null default 1;
alter table public.site_leads add column if not exists last_requested_at timestamptz not null default now();
alter table public.site_leads drop constraint if exists site_leads_email_check;
alter table public.site_leads add constraint site_leads_email_check
  check (char_length(email) <= 254 and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$');

alter table public.site_leads enable row level security;

-- Grants: the browser may insert these columns only. id / created_at / email_key are filled by the database.
revoke all on public.site_leads from anon, authenticated;
grant insert (site, form, email, page, referrer, consent, user_agent) on public.site_leads to anon, authenticated;
grant select on public.site_leads to authenticated;   -- narrowed to founders by the policy below

drop policy if exists site_leads_insert on public.site_leads;
create policy site_leads_insert on public.site_leads for insert to anon, authenticated
  with check (site in ('hcw') and form in ('chapter', 'intro') and consent is true);

drop policy if exists site_leads_founders_read on public.site_leads;
create policy site_leads_founders_read on public.site_leads for select to authenticated
  using (public.is_admin());

-- Flood throttle. Counters live in a private table: RLS on, no policy, no grant, so the browser can never read or write it.
create table if not exists public.site_leads_throttle (
  bucket text primary key,          -- 'm:YYYYMMDDHH24MI' / 'h:YYYYMMDDHH24' / 'd:YYYYMMDD' (UTC)
  n      int not null,
  ts     timestamptz not null default now()
);
alter table public.site_leads_throttle enable row level security;
revoke all on public.site_leads_throttle from public, anon, authenticated;

create or replace function public.site_leads_throttle_fn() returns trigger
language plpgsql security definer set search_path = pg_catalog, public as $fn$
declare
  nm int; nh int; nd int; ne int;
  t timestamptz := pg_catalog.now();
  ek text;
  hit uuid;
begin
  -- 1. REPEAT address (same site + form + any letter case): keep the one row, bump its counter, drop the new row. Answers 201 like a new one (no enumeration).
  --    This runs BEFORE the global counters, so repeats never use up the flood quota. A per-address bucket (5 bumps / hour) stops one address from spamming even the bump.
  select s.id into hit from public.site_leads s where s.site = new.site and s.form = new.form and s.email_key = pg_catalog.lower(new.email);
  if hit is not null then
    ek := 'e:' || pg_catalog.md5(new.site || '|' || new.form || '|' || pg_catalog.lower(new.email)) || ':' || pg_catalog.to_char(t at time zone 'utc', 'YYYYMMDDHH24');
    insert into public.site_leads_throttle as x (bucket, n, ts) values (ek, 1, t)
      on conflict (bucket) do update set n = x.n + 1 returning x.n into ne;
    if ne <= 5 then
      update public.site_leads set request_count = request_count + 1, last_requested_at = t where id = hit;
    end if;
    return null;
  end if;
  -- 2. NEW address: global backstop counters (minute / hour / day).
  insert into public.site_leads_throttle as x (bucket, n, ts)
    values ('m:' || pg_catalog.to_char(t at time zone 'utc', 'YYYYMMDDHH24MI'), 1, t)
    on conflict (bucket) do update set n = x.n + 1 returning x.n into nm;
  insert into public.site_leads_throttle as x (bucket, n, ts)
    values ('h:' || pg_catalog.to_char(t at time zone 'utc', 'YYYYMMDDHH24'), 1, t)
    on conflict (bucket) do update set n = x.n + 1 returning x.n into nh;
  insert into public.site_leads_throttle as x (bucket, n, ts)
    values ('d:' || pg_catalog.to_char(t at time zone 'utc', 'YYYYMMDD'), 1, t)
    on conflict (bucket) do update set n = x.n + 1 returning x.n into nd;
  if nm = 1 then   -- first insert of a new minute: tidy old buckets
    delete from public.site_leads_throttle where ts < t - interval '3 days';
  end if;
  if nm > 20 or nh > 150 or nd > 600 then
    raise exception 'rate limit' using errcode = 'PT429';   -- PostgREST turns PT429 into HTTP 429; the insert rolls back with its counters
  end if;
  return new;
end
$fn$;
revoke execute on function public.site_leads_throttle_fn() from public, anon, authenticated;

drop trigger if exists site_leads_zdedupe_trg on public.site_leads;   -- merged into the one trigger above (a single function = a fixed order)
drop function if exists public.site_leads_dedupe_fn();
drop trigger if exists site_leads_throttle_trg on public.site_leads;
create trigger site_leads_throttle_trg before insert on public.site_leads
  for each row execute function public.site_leads_throttle_fn();   -- per ROW: bulk arrays count too

-- No update / delete policy and no grant: nobody changes a row through the API.
notify pgrst, 'reload schema';
commit;
