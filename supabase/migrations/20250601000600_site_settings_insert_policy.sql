-- =============================================================================
-- Fix: Admin > Settings > Save failed with "new row violates row-level security
-- policy for table site_settings" (42501).
-- The save uses an upsert (INSERT ... ON CONFLICT DO UPDATE). Postgres checks
-- INSERT policies for upserts too, even when the row already exists, and
-- site_settings only had an UPDATE policy. The table can still only ever hold
-- one row (id = 1 check constraint).
-- =============================================================================

drop policy if exists "site_settings_insert_admin" on public.site_settings;
create policy "site_settings_insert_admin" on public.site_settings
  for insert to authenticated
  with check ((select public.is_admin()));
