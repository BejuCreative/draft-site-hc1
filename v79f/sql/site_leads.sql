-- BEJÚ site_leads v1 (STAGED 12-13, NOT APPLIED). Additive and idempotent; one transaction.
-- Collects the email a visitor types into the free-chapter forms on Dr. Judy's HCW site (site = 'hcw').
-- The browser uses the PUBLIC anon key: it may INSERT only, never read / change / delete. Founders (public.is_admin()) may read.
-- Does NOT touch any other table, function or policy.
begin;

create table if not exists public.site_leads (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  site        text not null,
  form        text not null,
  email       text not null check (char_length(email) <= 254 and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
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

-- No update / delete policy and no grant: nobody changes a row through the API.
notify pgrst, 'reload schema';
commit;
