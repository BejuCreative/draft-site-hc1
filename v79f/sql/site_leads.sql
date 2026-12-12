-- BEJÚ site_leads v1 (STAGED 12-13, NOT APPLIED). Additive and idempotent; one transaction.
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
  email       text not null check (char_length(email) <= 254 and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
                  and email !~ '^[=+\-@\t\r]'),   -- no leading = + - @ (spreadsheet formula injection when a founder opens an export)
  email_key   text generated always as (lower(email)) stored,   -- one row per address per form, any letter case
  page        text check (page is null or char_length(page) <= 300),
  referrer    text check (referrer is null or char_length(referrer) <= 300),
  consent     boolean not null,
  user_agent  text check (user_agent is null or char_length(user_agent) <= 300),
  unique (site, form, email_key)
);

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
  nm int; nh int; nd int;
  t timestamptz := pg_catalog.now();
begin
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

drop trigger if exists site_leads_throttle_trg on public.site_leads;
create trigger site_leads_throttle_trg before insert on public.site_leads
  for each row execute function public.site_leads_throttle_fn();   -- per ROW: duplicates and bulk arrays count too

-- Duplicate skip inside the database (merged from site_leads_dedupe.sql). ON CONFLICT DO NOTHING (PostgREST ignore-duplicates) needs SELECT for anon, which anon must not have.
-- A repeat email is dropped by this trigger and the API still answers 201, so addresses cannot be enumerated. Fires AFTER the throttle trigger (alphabetical order).
create or replace function public.site_leads_dedupe_fn() returns trigger
language plpgsql security definer set search_path = pg_catalog, public as $fn$
begin
  if exists (select 1 from public.site_leads s where s.site = new.site and s.form = new.form and s.email_key = lower(new.email)) then
    return null;
  end if;
  return new;
end $fn$;
revoke all on function public.site_leads_dedupe_fn() from public, anon, authenticated;
drop trigger if exists site_leads_zdedupe_trg on public.site_leads;
create trigger site_leads_zdedupe_trg before insert on public.site_leads
  for each row execute function public.site_leads_dedupe_fn();

-- No update / delete policy and no grant: nobody changes a row through the API.
notify pgrst, 'reload schema';
commit;
