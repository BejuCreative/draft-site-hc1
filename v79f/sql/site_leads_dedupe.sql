-- v79f: silent duplicate skip done inside the database. ON CONFLICT DO NOTHING (PostgREST ignore-duplicates) needs SELECT for anon, which anon must not have.
-- A repeat email is dropped by this trigger and the API still answers 201, so addresses cannot be enumerated. Fires AFTER the throttle trigger (alphabetical order).
begin;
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
commit;
