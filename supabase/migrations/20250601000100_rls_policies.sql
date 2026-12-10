-- =============================================================================
-- Shomii: Row Level Security
-- Public visitors use the anon key and can only read published content.
-- Admin access is decided by public.profiles.role, checked inside Postgres.
-- =============================================================================

-- True when the current JWT belongs to a profile with role = 'admin'.
-- SECURITY DEFINER so it can read profiles without recursing into RLS.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- Trigger functions must not be callable directly through the API.
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.increment_product_click_count() from public, anon, authenticated;

alter table public.profiles               enable row level security;
alter table public.categories             enable row level security;
alter table public.products               enable row level security;
alter table public.collections            enable row level security;
alter table public.collection_products    enable row level security;
alter table public.product_clicks         enable row level security;
alter table public.site_settings          enable row level security;
alter table public.contact_messages       enable row level security;
alter table public.newsletter_subscribers enable row level security;

-- -----------------------------------------------------------------------------
-- profiles: users see their own row; only admins can change roles.
-- No insert policy: rows are created by the auth trigger.
-- -----------------------------------------------------------------------------
create policy "profiles_select_own_or_admin" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));

create policy "profiles_update_admin" on public.profiles
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- -----------------------------------------------------------------------------
-- categories: readable by everyone, writable by admins.
-- -----------------------------------------------------------------------------
create policy "categories_select_all" on public.categories
  for select to anon, authenticated
  using (true);

create policy "categories_insert_admin" on public.categories
  for insert to authenticated with check ((select public.is_admin()));
create policy "categories_update_admin" on public.categories
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "categories_delete_admin" on public.categories
  for delete to authenticated using ((select public.is_admin()));

-- -----------------------------------------------------------------------------
-- products: published (and publish date reached) are public; admins see all.
-- -----------------------------------------------------------------------------
create policy "products_select_published_or_admin" on public.products
  for select to anon, authenticated
  using (
    (status = 'published' and published_at <= now())
    or (select public.is_admin())
  );

create policy "products_insert_admin" on public.products
  for insert to authenticated with check ((select public.is_admin()));
create policy "products_update_admin" on public.products
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "products_delete_admin" on public.products
  for delete to authenticated using ((select public.is_admin()));

-- -----------------------------------------------------------------------------
-- collections
-- -----------------------------------------------------------------------------
create policy "collections_select_published_or_admin" on public.collections
  for select to anon, authenticated
  using (status = 'published' or (select public.is_admin()));

create policy "collections_insert_admin" on public.collections
  for insert to authenticated with check ((select public.is_admin()));
create policy "collections_update_admin" on public.collections
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "collections_delete_admin" on public.collections
  for delete to authenticated using ((select public.is_admin()));

-- -----------------------------------------------------------------------------
-- collection_products: visible when both the collection and the product are
-- public, or to admins.
-- -----------------------------------------------------------------------------
create policy "collection_products_select_public_or_admin" on public.collection_products
  for select to anon, authenticated
  using (
    (select public.is_admin())
    or (
      exists (
        select 1 from public.collections c
        where c.id = collection_id and c.status = 'published'
      )
      and exists (
        select 1 from public.products p
        where p.id = product_id and p.status = 'published' and p.published_at <= now()
      )
    )
  );

create policy "collection_products_insert_admin" on public.collection_products
  for insert to authenticated with check ((select public.is_admin()));
create policy "collection_products_update_admin" on public.collection_products
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "collection_products_delete_admin" on public.collection_products
  for delete to authenticated using ((select public.is_admin()));

-- -----------------------------------------------------------------------------
-- product_clicks: admins can read. Nobody can insert through the public API;
-- the /go/[productId] route inserts with the service role key on the server,
-- so visitors cannot inflate counts by calling the REST API directly.
-- -----------------------------------------------------------------------------
create policy "product_clicks_select_admin" on public.product_clicks
  for select to authenticated using ((select public.is_admin()));

-- -----------------------------------------------------------------------------
-- site_settings: readable by everyone (site name, tagline, contact email),
-- writable by admins.
-- -----------------------------------------------------------------------------
create policy "site_settings_select_all" on public.site_settings
  for select to anon, authenticated using (true);

create policy "site_settings_update_admin" on public.site_settings
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- -----------------------------------------------------------------------------
-- contact_messages: anyone can submit a new message; only admins can read or
-- manage messages.
-- -----------------------------------------------------------------------------
create policy "contact_messages_insert_public" on public.contact_messages
  for insert to anon, authenticated
  with check (status = 'new');

create policy "contact_messages_select_admin" on public.contact_messages
  for select to authenticated using ((select public.is_admin()));
create policy "contact_messages_update_admin" on public.contact_messages
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "contact_messages_delete_admin" on public.contact_messages
  for delete to authenticated using ((select public.is_admin()));

-- -----------------------------------------------------------------------------
-- newsletter_subscribers: anyone can subscribe; only admins can read/delete.
-- -----------------------------------------------------------------------------
create policy "newsletter_insert_public" on public.newsletter_subscribers
  for insert to anon, authenticated with check (true);

create policy "newsletter_select_admin" on public.newsletter_subscribers
  for select to authenticated using ((select public.is_admin()));
create policy "newsletter_delete_admin" on public.newsletter_subscribers
  for delete to authenticated using ((select public.is_admin()));
