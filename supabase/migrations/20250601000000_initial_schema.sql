-- =============================================================================
-- Shomii: initial schema
-- Tables, constraints, indexes and triggers. RLS policies live in the next
-- migration file.
-- =============================================================================

create extension if not exists pg_trgm with schema extensions;

-- -----------------------------------------------------------------------------
-- Shared helpers
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- profiles (one row per auth user; role controls admin access)
-- -----------------------------------------------------------------------------
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text check (full_name is null or char_length(full_name) <= 120),
  role        text not null default 'user' check (role in ('admin', 'user')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- New auth users get a profile with the default 'user' role.
-- The role is never read from user metadata, because users control that.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, nullif(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- -----------------------------------------------------------------------------
-- categories
-- -----------------------------------------------------------------------------
create table public.categories (
  id           uuid primary key default gen_random_uuid(),
  name         text not null check (char_length(name) between 1 and 80),
  slug         text not null unique
               check (char_length(slug) <= 100 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description  text check (description is null or char_length(description) <= 1000),
  image_url    text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create trigger categories_set_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- products
-- -----------------------------------------------------------------------------
create table public.products (
  id                 uuid primary key default gen_random_uuid(),
  name               text not null check (char_length(name) between 1 and 160),
  slug               text not null unique
                     check (char_length(slug) <= 180 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  short_description  text check (short_description is null or char_length(short_description) <= 300),
  description        text check (description is null or char_length(description) <= 10000),
  price              numeric(12, 2) check (price is null or price >= 0),
  original_price     numeric(12, 2) check (original_price is null or original_price >= 0),
  currency           text not null default 'MYR' check (currency ~ '^[A-Z]{3}$'),
  category_id        uuid references public.categories (id) on delete restrict,
  main_image         text,
  images             jsonb not null default '[]'::jsonb check (jsonb_typeof(images) = 'array'),
  merchant_name      text check (merchant_name is null or char_length(merchant_name) <= 80),
  affiliate_url      text check (
                       affiliate_url is null
                       or (char_length(affiliate_url) <= 2048 and affiliate_url ~* '^https?://[^\s]+$')
                     ),
  affiliate_status   text not null default 'inactive' check (affiliate_status in ('active', 'inactive')),
  pros               jsonb not null default '[]'::jsonb check (jsonb_typeof(pros) = 'array'),
  cons               jsonb not null default '[]'::jsonb check (jsonb_typeof(cons) = 'array'),
  -- array of { "label": string, "value": string }
  specifications     jsonb not null default '[]'::jsonb check (jsonb_typeof(specifications) = 'array'),
  recommendation     text check (recommendation is null or char_length(recommendation) <= 5000),
  is_featured        boolean not null default false,
  status             text not null default 'draft' check (status in ('draft', 'published')),
  published_at       timestamptz,
  -- Denormalised counter maintained by a trigger on product_clicks.
  click_count        integer not null default 0 check (click_count >= 0),
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),

  constraint products_active_link_requires_url
    check (affiliate_status = 'inactive' or affiliate_url is not null),
  constraint products_published_requires_price
    check (status = 'draft' or price is not null),
  constraint products_published_requires_date
    check (status = 'draft' or published_at is not null)
);

create index products_status_published_at_idx on public.products (status, published_at desc);
create index products_category_id_idx on public.products (category_id);
create index products_featured_idx on public.products (published_at desc) where is_featured and status = 'published';
create index products_click_count_idx on public.products (click_count desc);
create index products_price_idx on public.products (price);
create index products_name_trgm_idx on public.products using gin (name extensions.gin_trgm_ops);

-- Clicks update click_count; that should not look like an editorial change.
create trigger products_set_updated_at
  before update on public.products
  for each row
  when (old.click_count is not distinct from new.click_count)
  execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- collections + collection_products (junction with manual ordering)
-- -----------------------------------------------------------------------------
create table public.collections (
  id           uuid primary key default gen_random_uuid(),
  title        text not null check (char_length(title) between 1 and 120),
  slug         text not null unique
               check (char_length(slug) <= 140 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description  text check (description is null or char_length(description) <= 2000),
  cover_image  text,
  status       text not null default 'draft' check (status in ('draft', 'published')),
  is_featured  boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index collections_status_idx on public.collections (status, created_at desc);

create trigger collections_set_updated_at
  before update on public.collections
  for each row execute function public.set_updated_at();

create table public.collection_products (
  id             uuid primary key default gen_random_uuid(),
  collection_id  uuid not null references public.collections (id) on delete cascade,
  product_id     uuid not null references public.products (id) on delete cascade,
  display_order  integer not null default 0 check (display_order >= 0),
  created_at     timestamptz not null default now(),
  constraint collection_products_unique unique (collection_id, product_id)
);

create index collection_products_order_idx on public.collection_products (collection_id, display_order);
create index collection_products_product_idx on public.collection_products (product_id);

-- -----------------------------------------------------------------------------
-- product_clicks (outbound affiliate clicks; no IPs or user identifiers)
-- -----------------------------------------------------------------------------
create table public.product_clicks (
  id           bigint generated always as identity primary key,
  product_id   uuid not null references public.products (id) on delete cascade,
  clicked_at   timestamptz not null default now(),
  referrer     text check (referrer is null or char_length(referrer) <= 500),
  device_type  text check (device_type is null or device_type in ('mobile', 'tablet', 'desktop', 'unknown'))
);

create index product_clicks_clicked_at_idx on public.product_clicks (clicked_at desc);
create index product_clicks_product_idx on public.product_clicks (product_id, clicked_at desc);

create or replace function public.increment_product_click_count()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.products
     set click_count = click_count + 1
   where id = new.product_id;
  return new;
end;
$$;

create trigger product_clicks_increment_count
  after insert on public.product_clicks
  for each row execute function public.increment_product_click_count();

-- -----------------------------------------------------------------------------
-- site_settings (single row)
-- -----------------------------------------------------------------------------
create table public.site_settings (
  id             smallint primary key default 1 check (id = 1),
  site_name      text not null default 'Shomii' check (char_length(site_name) between 1 and 60),
  tagline        text check (tagline is null or char_length(tagline) <= 160),
  logo_url       text,
  contact_email  text check (
                   contact_email is null
                   or (char_length(contact_email) <= 254 and contact_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$')
                 ),
  updated_at     timestamptz not null default now()
);

create trigger site_settings_set_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

insert into public.site_settings (id, site_name, tagline)
values (1, 'Shomii', 'Only Quality, Always Worth It.')
on conflict (id) do nothing;

-- -----------------------------------------------------------------------------
-- contact_messages
-- -----------------------------------------------------------------------------
create table public.contact_messages (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 1 and 100),
  email       text not null check (char_length(email) <= 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  subject     text not null check (char_length(subject) between 1 and 150),
  message     text not null check (char_length(message) between 10 and 5000),
  status      text not null default 'new' check (status in ('new', 'read', 'archived')),
  created_at  timestamptz not null default now()
);

create index contact_messages_created_at_idx on public.contact_messages (created_at desc);

-- -----------------------------------------------------------------------------
-- newsletter_subscribers (stored locally; no paid email service required)
-- -----------------------------------------------------------------------------
create table public.newsletter_subscribers (
  id          uuid primary key default gen_random_uuid(),
  email       text not null check (char_length(email) <= 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  created_at  timestamptz not null default now()
);

create unique index newsletter_subscribers_email_key on public.newsletter_subscribers (lower(email));
