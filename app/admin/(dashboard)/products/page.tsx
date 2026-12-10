import type { Metadata } from "next";
import Link from "next/link";
import { Package, Plus, Search, Star } from "lucide-react";
import { PageHeader, StatusBadge } from "@/components/admin/ui";
import { ProductRowActions } from "@/components/admin/ProductRowActions";
import { AppImage } from "@/components/ui/AppImage";
import { Alert } from "@/components/ui/Alert";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { listAdminProducts, listCategoryOptions } from "@/lib/data/admin";
import { formatDate, formatNumber, formatPrice } from "@/lib/utils/format";
import { firstParam, pageParam, type SearchParams } from "@/lib/utils/params";

export const metadata: Metadata = { title: "Products" };

export default async function AdminProductsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const q = firstParam(sp.q);
  const status = firstParam(sp.status);
  const category = firstParam(sp.category);
  const page = pageParam(sp.page);

  const [{ items, total, pageCount }, categories] = await Promise.all([
    listAdminProducts({ q, status, category, page }),
    listCategoryOptions(),
  ]);

  const hrefFor = (p: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (status) params.set("status", status);
    if (category) params.set("category", category);
    if (p > 1) params.set("page", String(p));
    return `/admin/products${params.size ? `?${params}` : ""}`;
  };
  const filtered = Boolean(q || status || category);

  return (
    <>
      <PageHeader
        title="Products"
        description={`${formatNumber(total)} ${total === 1 ? "product" : "products"}${filtered ? " match your filters" : ""}.`}
        actions={
          <Link href="/admin/products/new" className="a-btn-primary">
            <Plus className="h-4 w-4" aria-hidden /> New product
          </Link>
        }
      />

      {firstParam(sp.deleted) && (
        <Alert kind="success" tone="dark" className="mb-4">
          Product deleted.
        </Alert>
      )}

      <form method="get" className="a-card mb-4 grid gap-3 p-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_auto]">
        <div className="relative">
          <label htmlFor="q" className="sr-only">
            Search products
          </label>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-night-muted" aria-hidden />
          <input id="q" name="q" type="search" defaultValue={q} placeholder="Search by name" className="a-input pl-10" />
        </div>
        <div>
          <label htmlFor="status" className="sr-only">
            Status
          </label>
          <select id="status" name="status" defaultValue={status} className="a-input">
            <option value="">All statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>
        <div>
          <label htmlFor="category" className="sr-only">
            Category
          </label>
          <select id="category" name="category" defaultValue={category} className="a-input">
            <option value="">All categories</option>
            <option value="none">Uncategorised</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex gap-2">
          <button type="submit" className="a-btn-secondary flex-1">
            Filter
          </button>
          {filtered && (
            <Link href="/admin/products" className="a-btn-ghost">
              Clear
            </Link>
          )}
        </div>
      </form>

      {items.length === 0 ? (
        <EmptyState
          tone="dark"
          icon={Package}
          title={filtered ? "No products match" : "No products yet"}
          description={filtered ? "Try different filters." : "Create your first product to start building the catalogue."}
          action={
            !filtered && (
              <Link href="/admin/products/new" className="a-btn-primary">
                <Plus className="h-4 w-4" aria-hidden /> New product
              </Link>
            )
          }
        />
      ) : (
        <div className="a-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-sm">
              <thead className="border-b border-night-line text-left text-xs text-night-muted">
                <tr>
                  <th scope="col" className="px-5 py-3 font-medium">Product</th>
                  <th scope="col" className="px-3 py-3 font-medium">Price</th>
                  <th scope="col" className="px-3 py-3 font-medium">Status</th>
                  <th scope="col" className="px-3 py-3 font-medium">Affiliate link</th>
                  <th scope="col" className="px-3 py-3 text-right font-medium">Clicks</th>
                  <th scope="col" className="px-3 py-3 font-medium">Updated</th>
                  <th scope="col" className="px-5 py-3 text-right font-medium">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-night-line">
                {items.map((p) => {
                  const scheduled = p.status === "published" && p.published_at && new Date(p.published_at) > new Date();
                  return (
                    <tr key={p.id} className="transition-colors hover:bg-night-raised/50">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-night-raised">
                            <AppImage src={p.main_image} alt="" fill sizes="44px" className="object-contain p-1" fallbackClassName="bg-night-raised text-night-muted" />
                          </span>
                          <div className="min-w-0">
                            <Link href={`/admin/products/${p.id}/edit`} className="flex items-center gap-1.5 font-medium hover:text-brand">
                              <span className="truncate">{p.name}</span>
                              {p.is_featured && <Star className="h-3.5 w-3.5 shrink-0 fill-amber-300 text-amber-300" aria-label="Featured" />}
                            </Link>
                            <p className="truncate text-xs text-night-muted">{p.category?.name ?? "Uncategorised"}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 tabular-nums">{formatPrice(p.price, p.currency) ?? <span className="text-night-muted">—</span>}</td>
                      <td className="px-3 py-3">
                        <StatusBadge status={scheduled ? "scheduled" : p.status} />
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2">
                          <StatusBadge status={p.affiliate_url ? p.affiliate_status : "inactive"} />
                          {p.merchant_name && <span className="truncate text-xs text-night-muted">{p.merchant_name}</span>}
                        </div>
                      </td>
                      <td className="px-3 py-3 text-right font-medium tabular-nums">{formatNumber(p.click_count)}</td>
                      <td className="px-3 py-3 text-xs whitespace-nowrap text-night-muted">{formatDate(p.updated_at)}</td>
                      <td className="px-5 py-3">
                        <ProductRowActions id={p.id} name={p.name} status={p.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="mt-6">
        <Pagination page={page} pageCount={pageCount} hrefFor={hrefFor} tone="dark" />
      </div>
    </>
  );
}
