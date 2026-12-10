-- =============================================================================
-- Shomii: admin allow-list
-- Emails listed in public.admin_emails get the admin role as soon as the
-- account exists AND its email is confirmed. Confirmation matters: without it,
-- anyone could sign up with the owner's address and inherit admin rights.
-- The list is filled by scripts/migrate.mjs from the ADMIN_EMAIL variable.
-- Removing an email from the list does not demote an existing admin; change
-- public.profiles.role for that.
-- =============================================================================

create table if not exists public.admin_emails (
  email       text primary key check (email = lower(email) and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  created_at  timestamptz not null default now()
);

-- Not exposed through the API at all: RLS on, no policies, no grants.
alter table public.admin_emails enable row level security;
revoke all on public.admin_emails from anon, authenticated;

create or replace function public.grant_admin_if_allowed()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.email_confirmed_at is not null
     and exists (select 1 from public.admin_emails a where a.email = lower(new.email)) then
    insert into public.profiles (id, role)
    values (new.id, 'admin')
    on conflict (id) do update set role = 'admin';
  end if;
  return new;
end;
$$;

revoke all on function public.grant_admin_if_allowed() from public, anon, authenticated;

drop trigger if exists on_auth_user_admin_check on auth.users;
create trigger on_auth_user_admin_check
  after insert or update of email_confirmed_at, email on auth.users
  for each row execute function public.grant_admin_if_allowed();

-- Accounts that existed before these migrations ran still get a profile row.
insert into public.profiles (id, full_name)
select u.id, nullif(u.raw_user_meta_data ->> 'full_name', '')
from auth.users u
on conflict (id) do nothing;
