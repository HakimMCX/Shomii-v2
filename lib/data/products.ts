import "server-only";
import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/public";
import { isSupabaseConfigured } from "@/lib/env";
import { toSpecifications, toStringArray } from "@/lib/utils/json";
import type { ProductDetail, ProductSummary } from "@/types";

export const PRODUCT_SUMMARY_SELECT =
  "id, name, slug, short_description, price, original_price, currency, main_image, is_featured, affiliate_status, merchant_name, click_count, published_at, category:categories(name, slug)" as const;

export const PRODUCTS_PER_PAGE = 12;

export type ProductSort = "newest" | "price-asc" | "price-desc" | "popular";
export const PRODUCT_SORTS: { value: ProductSort; label: string }[] = [
  { value: "newest", label: "Newest" },
  { value: "popular", label: "Most popular" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
];

function fail(context: string, error: { message: string }): never {
  console.error(`[data] ${context}:`, error.message);
  throw new Error(`Could not load ${context}.`);
}

/** Visible = published and publish date reached. RLS enforces this too. */
function nowIso() {
  return new Date().toISOString();
}

export async function getFeaturedProducts(limit = 8): Promise<ProductSummary[]> {
  if (!isSupabaseConfigured()) return [];
  const { data, error } = await createPublicClient()
    .from("products")
    .select(PRODUCT_SUMMARY_SELECT)
    .eq("status", "published")
    .lte("published_at", nowIso())
    .eq("is_featured", true)
    .order("published_at", { ascending: false })
    .limit(limit);
  if (error) fail("featured products", error);
  return data ?? [];
}

export async function getLatestProducts(limit = 8): Promise<ProductSummary[]> {
  if (!isSupabaseConfigured()) return [];
  const { data, error } = await createPublicClient()
    .from("products")
    .select(PRODUCT_SUMMARY_SELECT)
    .eq("status", "published")
    .lte("published_at", nowIso())
    .order("published_at", { ascending: false })
    .limit(limit);
  if (error) fail("latest products", error);
  return data ?? [];
}

/** Only products with at least one recorded click count as "popular". */
export async function getPopularProducts(limit = 4): Promise<ProductSummary[]> {
  if (!isSupabaseConfigured()) return [];
  const { data, error } = await createPublicClient()
    .from("products")
    .select(PRODUCT_SUMMARY_SELECT)
    .eq("status", "published")
    .lte("published_at", nowIso())
    .gt("click_count", 0)
    .order("click_count", { ascending: false })
    .order("published_at", { ascending: false })
    .limit(limit);
  if (error) fail("popular products", error);
  return data ?? [];
}

export type ProductQuery = {
  q?: string;
  category?: string;
  min?: number;
  max?: number;
  sort?: ProductSort;
  page?: number;
};

export type ProductPage = {
  items: ProductSummary[];
  total: number;
  page: number;
  pageCount: number;
};

/** Escapes LIKE wildcards so user input is matched literally. */
function escapeLike(value: string) {
  return value.replace(/[\\%_]/g, (m) => `\\${m}`);
}

export async function searchProducts(query: ProductQuery): Promise<ProductPage> {
  const page = Math.max(1, Math.floor(query.page ?? 1));
  if (!isSupabaseConfigured()) return { items: [], total: 0, page, pageCount: 0 };

  const supabase = createPublicClient();

  let categoryId: string | null = null;
  if (query.category) {
    const { data: cat, error: catError } = await supabase
      .from("categories")
      .select("id")
      .eq("slug", query.category)
      .maybeSingle();
    if (catError) fail("category", catError);
    if (!cat) return { items: [], total: 0, page, pageCount: 0 };
    categoryId = cat.id;
  }

  let request = supabase
    .from("products")
    .select(PRODUCT_SUMMARY_SELECT, { count: "exact" })
    .eq("status", "published")
    .lte("published_at", nowIso());

  const q = query.q?.trim().slice(0, 100);
  if (q) request = request.ilike("name", `%${escapeLike(q)}%`);
  if (categoryId) request = request.eq("category_id", categoryId);
  if (query.min !== undefined) request = request.gte("price", query.min);
  if (query.max !== undefined) request = request.lte("price", query.max);

  switch (query.sort) {
    case "price-asc":
      request = request.order("price", { ascending: true, nullsFirst: false });
      break;
    case "price-desc":
      request = request.order("price", { ascending: false, nullsFirst: false });
      break;
    case "popular":
      request = request.order("click_count", { ascending: false });
      break;
    default:
      break;
  }
  request = request.order("published_at", { ascending: false }).order("id");

  const from = (page - 1) * PRODUCTS_PER_PAGE;
  const { data, error, count } = await request.range(from, from + PRODUCTS_PER_PAGE - 1);

  // Requesting a page past the end returns a 416-style error from PostgREST.
  if (error && error.code === "PGRST103") {
    return { items: [], total: count ?? 0, page, pageCount: Math.ceil((count ?? 0) / PRODUCTS_PER_PAGE) };
  }
  if (error) fail("products", error);

  const total = count ?? 0;
  return { items: data ?? [], total, page, pageCount: Math.ceil(total / PRODUCTS_PER_PAGE) };
}

export const getProductBySlug = cache(async (slug: string): Promise<ProductDetail | null> => {
  if (!isSupabaseConfigured()) return null;
  const { data, error } = await createPublicClient()
    .from("products")
    .select(
      `${PRODUCT_SUMMARY_SELECT}, description, images, pros, cons, specifications, recommendation, category_id, status, affiliate_url`,
    )
    .eq("slug", slug)
    .eq("status", "published")
    .lte("published_at", nowIso())
    .maybeSingle();
  if (error) fail("product", error);
  if (!data) return null;
  const { affiliate_url, ...rest } = data;
  return {
    ...rest,
    images: toStringArray(data.images),
    pros: toStringArray(data.pros),
    cons: toStringArray(data.cons),
    specifications: toSpecifications(data.specifications),
    affiliate_url_present: Boolean(affiliate_url),
  };
});

export async function getRelatedProducts(product: ProductDetail, limit = 4): Promise<ProductSummary[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = createPublicClient();
  const base = () =>
    supabase
      .from("products")
      .select(PRODUCT_SUMMARY_SELECT)
      .eq("status", "published")
      .lte("published_at", nowIso())
      .neq("id", product.id);

  let related: ProductSummary[] = [];
  if (product.category_id) {
    const { data, error } = await base()
      .eq("category_id", product.category_id)
      .order("click_count", { ascending: false })
      .order("published_at", { ascending: false })
      .limit(limit);
    if (error) fail("related products", error);
    related = data ?? [];
  }

  if (related.length < limit) {
    const exclude = [product.id, ...related.map((p) => p.id)];
    const { data, error } = await base()
      .not("id", "in", `(${exclude.join(",")})`)
      .order("published_at", { ascending: false })
      .limit(limit - related.length);
    if (error) fail("related products", error);
    related = [...related, ...(data ?? [])];
  }
  return related;
}

export async function getSitemapProducts(): Promise<{ slug: string; updated_at: string }[]> {
  if (!isSupabaseConfigured()) return [];
  const { data, error } = await createPublicClient()
    .from("products")
    .select("slug, updated_at")
    .eq("status", "published")
    .lte("published_at", nowIso())
    .order("published_at", { ascending: false })
    .limit(5000);
  if (error) fail("sitemap products", error);
  return data ?? [];
}
