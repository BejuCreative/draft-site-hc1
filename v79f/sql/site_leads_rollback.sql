-- Rollback for site_leads.sql. WARNING: deletes every collected email. Export first (select * from public.site_leads).
begin;
drop trigger if exists site_leads_zdedupe_trg on public.site_leads;
drop function if exists public.site_leads_dedupe_fn();
drop trigger if exists site_leads_throttle_trg on public.site_leads;
drop function if exists public.site_leads_throttle_fn();
drop table if exists public.site_leads_throttle;
drop policy if exists site_leads_insert on public.site_leads;
drop policy if exists site_leads_founders_read on public.site_leads;
drop table if exists public.site_leads;
notify pgrst, 'reload schema';
commit;
