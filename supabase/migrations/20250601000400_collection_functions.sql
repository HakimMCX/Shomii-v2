-- =============================================================================
-- Shomii: replace a collection's product list in one transaction.
-- SECURITY INVOKER: RLS on collection_products still requires an admin.
-- Array order becomes display_order (0, 1, 2, ...).
-- =============================================================================

create or replace function public.set_collection_products(p_collection_id uuid, p_product_ids uuid[])
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Not authorised' using errcode = '42501';
  end if;

  delete from public.collection_products where collection_id = p_collection_id;

  insert into public.collection_products (collection_id, product_id, display_order)
  select p_collection_id, t.pid, (t.ord - 1)::integer
  from unnest(coalesce(p_product_ids, '{}'::uuid[])) with ordinality as t(pid, ord);
end;
$$;

revoke all on function public.set_collection_products(uuid, uuid[]) from public, anon;
grant execute on function public.set_collection_products(uuid, uuid[]) to authenticated;
