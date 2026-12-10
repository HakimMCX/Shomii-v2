import "server-only";
import { createClient } from "@/lib/supabase/server";
import { toSpecifications, toStringArray } from "@/lib/utils/json";
import { PRODUCT_SUMMARY_SELECT } from "@/lib/data/products";
import type { ProductDetail } from "@/types";

/**
 * Admin read queries. They use the signed-in user's session, so RLS decides
 * what comes back. Every admin page calls requireAdminPage() before these.
 */

function fail(context: string, error: { message: string }): never {
  console.error(`[admin data] ${context}:`, error.message);
  throw new Error(`Could not load ${context}: ${error.message}`);
}

async function count(
  table: "products" | "categories" | "collections" | "contact_messages" | "newsletter_subscribers",
  filter?: { column: string; value: string },
) {
  const supabase = await createClient();
  let q = supabase.from(table).select("id", { count: "exact", head: true });
  if (filter) q = q.eq(filter.column, filter.value);
  const { count: n, error } = await q;
  if (error) fail(`${table} count`, error);
  return n ?? 0;
}

export async function getNewMessageCount() {
  return count("contact_messages", { column: "status", value: "new" });
}

export async function getDashboardData() {
  const supabase = await createClient();
  const [total, published, drafts, categories, collections, summary, topProducts, recent] = await Promise.all([
    count("products"),
    count("products", { column: "status", value: "published" }),
    count("products", { column: "status", value: "draft" }),
    count("categories"),
    count("collections"),
    supabase.rpc("click_summary"),
    supabase
      .from("products")
      .select("id, name, slug, main_image, click_count, affiliate_status, status")
      .gt("click_count", 0)
      .order("click_count", { ascending: false })
      .limit(5),
    supabase
      .from("products")
      .select("id, name, main_image, status, updated_at, created_at, published_at")
      .order("updated_at", { ascending: false })
      .limit(6),
  ]);
  if (summary.error) fail("click summary", summary.error);
  if (topProducts.error) fail("top products", topProducts.error);
  if (recent.error) fail("recent products", recent.error);

  const s = summary.data?.[0] ?? { total: 0, today: 0, this_week: 0, this_month: 0 };
  return {
    counts: { total, published, drafts, categories, collections },
    clicks: {
      total: Number(s.total),
      today: Number(s.today),
      week: Number(s.this_week),
      month: Number(s.this_month),
    },
    topProducts: topProducts.data ?? [],
    recent: recent.data ?? [],
  };
}

export const ADMIN_PAGE_SIZE = 20;

export async function listAdminProducts(opts: { q?: string; status?: string; category?: string; page: number }) {
  const supabase = await createClient();
  let q = supabase
    .from("products")
    .select(
      "id, name, slug, price, currency, main_image, status, is_featured, affiliate_status, affiliate_url, merchant_name, click_count, published_at, updated_at, category:categories(id, name)",
      { count: "exact" },
    );
  const term = opts.q?.trim().slice(0, 100);
  if (term) q = q.ilike("name", `%${term.replace(/[\\%_]/g, (m) => `\\${m}`)}%`);
  if (opts.status === "draft" || opts.status === "published") q = q.eq("status", opts.status);
  if (opts.category === "none") q = q.is("category_id", null);
  else if (opts.category && /^[0-9a-f-]{36}$/i.test(opts.category)) q = q.eq("category_id", opts.category);

  const from = (opts.page - 1) * ADMIN_PAGE_SIZE;
  const { data, error, count: total } = await q
    .order("updated_at", { ascending: false })
    .range(from, from + ADMIN_PAGE_SIZE - 1);
  if (error && error.code !== "PGRST103") fail("products", error);
  return { items: data ?? [], total: total ?? 0, pageCount: Math.ceil((total ?? 0) / ADMIN_PAGE_SIZE) };
}

export async function getAdminProduct(id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.from("products").select("*").eq("id", id).maybeSingle();
  if (error) fail("product", error);
  return data;
}

/** Same shape as the public detail view, for previews of drafts. */
export async function getAdminProductPreview(id: string): Promise<ProductDetail | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(
      `${PRODUCT_SUMMARY_SELECT}, description, images, pros, cons, specifications, recommendation, category_id, status, affiliate_url`,
    )
    .eq("id", id)
    .maybeSingle();
  if (error) fail("product preview", error);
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
}

export async function listCategoriesWithCounts() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("categories").select("*, products(count)").order("name");
  if (error) fail("categories", error);
  return (data ?? []).map(({ products, ...c }) => ({ ...c, product_count: products?.[0]?.count ?? 0 }));
}

export async function listCategoryOptions() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("categories").select("id, name").order("name");
  if (error) fail("categories", error);
  return data ?? [];
}

export async function listAdminCollections() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("collections")
    .select("id, title, slug, status, is_featured, cover_image, updated_at, collection_products(count)")
    .order("updated_at", { ascending: false });
  if (error) fail("collections", error);
  return (data ?? []).map(({ collection_products, ...c }) => ({
    ...c,
    product_count: collection_products?.[0]?.count ?? 0,
  }));
}

export async function getAdminCollection(id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.from("collections").select("*").eq("id", id).maybeSingle();
  if (error) fail("collection", error);
  if (!data) return null;
  const { data: items, error: itemsError } = await supabase
    .from("collection_products")
    .select("product_id, display_order")
    .eq("collection_id", id)
    .order("display_order");
  if (itemsError) fail("collection products", itemsError);
  return { ...data, productIds: (items ?? []).map((i) => i.product_id) };
}

/** Light product list for pickers (collections). */
export async function listProductOptions() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("id, name, main_image, status, price, currency")
    .order("name")
    .limit(1000); // Supabase's default API row cap; plenty for a curated catalogue.
  if (error) fail("product options", error);
  return data ?? [];
}

export type AnalyticsRange = "7d" | "30d" | "90d" | "all";

export async function getAnalyticsData(range: AnalyticsRange) {
  const supabase = await createClient();
  const days = range === "7d" ? 7 : range === "30d" ? 30 : range === "90d" ? 90 : null;
  const since = days ? new Date(Date.now() - days * 86_400_000).toISOString() : null;

  const [summary, daily, weekly, monthly, byCategory, top, devices] = await Promise.all([
    supabase.rpc("click_summary"),
    supabase.rpc("click_trend", { p_unit: "day", p_points: 30 }),
    supabase.rpc("click_trend", { p_unit: "week", p_points: 12 }),
    supabase.rpc("click_trend", { p_unit: "month", p_points: 12 }),
    supabase.rpc("clicks_by_category", { p_since: since }),
    supabase.rpc("top_clicked_products", { p_since: since, p_limit: 10 }),
    supabase.rpc("clicks_by_device", { p_since: since }),
  ]);
  for (const [name, r] of Object.entries({ summary, daily, weekly, monthly, byCategory, top, devices })) {
    if (r.error) fail(`analytics ${name}`, r.error);
  }

  const s = summary.data?.[0] ?? { total: 0, today: 0, this_week: 0, this_month: 0 };
  return {
    summary: { total: Number(s.total), today: Number(s.today), week: Number(s.this_week), month: Number(s.this_month) },
    daily: (daily.data ?? []).map((d) => ({ bucket: d.bucket, clicks: Number(d.clicks) })),
    weekly: (weekly.data ?? []).map((d) => ({ bucket: d.bucket, clicks: Number(d.clicks) })),
    monthly: (monthly.data ?? []).map((d) => ({ bucket: d.bucket, clicks: Number(d.clicks) })),
    byCategory: (byCategory.data ?? []).map((c) => ({ label: c.category_name, value: Number(c.clicks) })),
    top: (top.data ?? []).map((t) => ({ ...t, clicks: Number(t.clicks) })),
    devices: (devices.data ?? []).map((d) => ({ label: d.device_type, value: Number(d.clicks) })),
  };
}

export async function listMessages(status: string, page: number) {
  const supabase = await createClient();
  let q = supabase.from("contact_messages").select("*", { count: "exact" });
  if (status === "new" || status === "read" || status === "archived") q = q.eq("status", status);
  else q = q.neq("status", "archived");
  const from = (page - 1) * ADMIN_PAGE_SIZE;
  const { data, error, count: total } = await q
    .order("created_at", { ascending: false })
    .range(from, from + ADMIN_PAGE_SIZE - 1);
  if (error && error.code !== "PGRST103") fail("messages", error);
  return { items: data ?? [], total: total ?? 0, pageCount: Math.ceil((total ?? 0) / ADMIN_PAGE_SIZE) };
}

export async function listSubscribers(page: number) {
  const supabase = await createClient();
  const from = (page - 1) * 50;
  const { data, error, count: total } = await supabase
    .from("newsletter_subscribers")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, from + 49);
  if (error && error.code !== "PGRST103") fail("subscribers", error);
  return { items: data ?? [], total: total ?? 0, pageCount: Math.ceil((total ?? 0) / 50) };
}

export async function getAdminSettings() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("site_settings").select("*").eq("id", 1).maybeSingle();
  if (error) fail("settings", error);
  return data;
}
