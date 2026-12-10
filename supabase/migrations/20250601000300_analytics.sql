-- =============================================================================
-- Shomii: analytics functions
-- All functions are SECURITY INVOKER, so product_clicks RLS still applies and
-- only admins get data back. They also raise an error for non-admins so a
-- misconfigured caller cannot mistake an empty result for "no clicks".
-- Time buckets use Malaysia time (Asia/Kuala_Lumpur).
-- =============================================================================

create or replace function public.click_summary()
returns table (total bigint, today bigint, this_week bigint, this_month bigint)
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  local_now timestamp := now() at time zone 'Asia/Kuala_Lumpur';
  day_start   timestamptz := date_trunc('day', local_now) at time zone 'Asia/Kuala_Lumpur';
  week_start  timestamptz := date_trunc('week', local_now) at time zone 'Asia/Kuala_Lumpur';
  month_start timestamptz := date_trunc('month', local_now) at time zone 'Asia/Kuala_Lumpur';
begin
  if not public.is_admin() then
    raise exception 'Not authorised' using errcode = '42501';
  end if;

  return query
  select
    count(*)::bigint,
    count(*) filter (where c.clicked_at >= day_start)::bigint,
    count(*) filter (where c.clicked_at >= week_start)::bigint,
    count(*) filter (where c.clicked_at >= month_start)::bigint
  from public.product_clicks c;
end;
$$;

-- Click counts per day / week / month for the last p_points buckets,
-- including empty buckets (zero) so charts have no gaps.
create or replace function public.click_trend(p_unit text, p_points integer)
returns table (bucket date, clicks bigint)
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  step         interval;
  last_bucket  timestamp;
  first_bucket timestamp;
begin
  if not public.is_admin() then
    raise exception 'Not authorised' using errcode = '42501';
  end if;
  if p_unit not in ('day', 'week', 'month') then
    raise exception 'p_unit must be day, week or month';
  end if;
  if p_points < 1 or p_points > 366 then
    raise exception 'p_points must be between 1 and 366';
  end if;

  step := ('1 ' || p_unit)::interval;
  last_bucket := date_trunc(p_unit, now() at time zone 'Asia/Kuala_Lumpur');
  first_bucket := last_bucket - step * (p_points - 1);

  return query
  with series as (
    select generate_series(first_bucket, last_bucket, step) as b
  ),
  counts as (
    select date_trunc(p_unit, c.clicked_at at time zone 'Asia/Kuala_Lumpur') as b, count(*)::bigint as n
    from public.product_clicks c
    where c.clicked_at >= (first_bucket at time zone 'Asia/Kuala_Lumpur')
    group by 1
  )
  select s.b::date, coalesce(counts.n, 0)::bigint
  from series s
  left join counts on counts.b = s.b
  order by s.b;
end;
$$;

create or replace function public.clicks_by_category(p_since timestamptz default null)
returns table (category_id uuid, category_name text, clicks bigint)
language plpgsql
stable
security invoker
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Not authorised' using errcode = '42501';
  end if;

  return query
  select cat.id, coalesce(cat.name, 'Uncategorised'), count(c.id)::bigint
  from public.product_clicks c
  join public.products p on p.id = c.product_id
  left join public.categories cat on cat.id = p.category_id
  where p_since is null or c.clicked_at >= p_since
  group by cat.id, cat.name
  order by 3 desc;
end;
$$;

create or replace function public.top_clicked_products(
  p_since timestamptz default null,
  p_limit integer default 10
)
returns table (
  product_id uuid,
  name text,
  slug text,
  main_image text,
  merchant_name text,
  affiliate_status text,
  clicks bigint
)
language plpgsql
stable
security invoker
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Not authorised' using errcode = '42501';
  end if;

  return query
  select p.id, p.name, p.slug, p.main_image, p.merchant_name, p.affiliate_status, count(c.id)::bigint
  from public.product_clicks c
  join public.products p on p.id = c.product_id
  where p_since is null or c.clicked_at >= p_since
  group by p.id
  order by 7 desc, p.name
  limit least(greatest(p_limit, 1), 100);
end;
$$;

create or replace function public.clicks_by_device(p_since timestamptz default null)
returns table (device_type text, clicks bigint)
language plpgsql
stable
security invoker
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Not authorised' using errcode = '42501';
  end if;

  return query
  select coalesce(c.device_type, 'unknown'), count(*)::bigint
  from public.product_clicks c
  where p_since is null or c.clicked_at >= p_since
  group by 1
  order by 2 desc;
end;
$$;

revoke all on function public.clicks_by_device(timestamptz) from public, anon;
grant execute on function public.clicks_by_device(timestamptz) to authenticated;

revoke all on function public.click_summary() from public, anon;
revoke all on function public.click_trend(text, integer) from public, anon;
revoke all on function public.clicks_by_category(timestamptz) from public, anon;
revoke all on function public.top_clicked_products(timestamptz, integer) from public, anon;

grant execute on function public.click_summary() to authenticated;
grant execute on function public.click_trend(text, integer) to authenticated;
grant execute on function public.clicks_by_category(timestamptz) to authenticated;
grant execute on function public.top_clicked_products(timestamptz, integer) to authenticated;
