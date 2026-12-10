import "server-only";
import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/public";
import { isSupabaseConfigured } from "@/lib/env";
import { PRODUCT_SUMMARY_SELECT } from "@/lib/data/products";
import type { CollectionSummary, ProductSummary } from "@/types";

function fail(context: string, error: { message: string }): never {
  console.error(`[data] ${context}:`, error.message);
  throw new Error(`Could not load ${context}.`);
}

export async function getPublishedCollections(opts: { featuredOnly?: boolean; limit?: number } = {}) {
  if (!isSupabaseConfigured()) return [] as CollectionSummary[];
  let request = createPublicClient()
    .from("collections")
    .select("id, title, slug, description, cover_image, is_featured, created_at, collection_products(count)")
    .eq("status", "published");
  if (opts.featuredOnly) request = request.eq("is_featured", true);
  request = request.order("is_featured", { ascending: false }).order("created_at", { ascending: false });
  if (opts.limit) request = request.limit(opts.limit);

  const { data, error } = await request;
  if (error) fail("collections", error);
  return (data ?? []).map(
    (c): CollectionSummary => ({
      id: c.id,
      title: c.title,
      slug: c.slug,
      description: c.description,
      cover_image: c.cover_image,
      product_count: c.collection_products?.[0]?.count ?? 0,
    }),
  );
}

export const getCollectionBySlug = cache(async (slug: string) => {
  if (!isSupabaseConfigured()) return null;
  const supabase = createPublicClient();
  const { data: collection, error } = await supabase
    .from("collections")
    .select("id, title, slug, description, cover_image, updated_at")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  if (error) fail("collection", error);
  if (!collection) return null;

  const { data: items, error: itemsError } = await supabase
    .from("collection_products")
    .select(`display_order, product:products(${PRODUCT_SUMMARY_SELECT})`)
    .eq("collection_id", collection.id)
    .order("display_order", { ascending: true });
  if (itemsError) fail("collection products", itemsError);

  const products = (items ?? [])
    .map((i) => i.product)
    .filter((p): p is ProductSummary => Boolean(p));

  return { ...collection, products };
});

export async function getSitemapCollections(): Promise<{ slug: string; updated_at: string }[]> {
  if (!isSupabaseConfigured()) return [];
  const { data, error } = await createPublicClient()
    .from("collections")
    .select("slug, updated_at")
    .eq("status", "published");
  if (error) fail("sitemap collections", error);
  return data ?? [];
}
