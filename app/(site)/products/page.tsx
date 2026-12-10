import type { Metadata } from "next";
import Link from "next/link";
import { SearchX } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { ProductGrid } from "@/components/products/ProductCard";
import { ProductFilters } from "@/components/products/ProductFilters";
import { getCategories } from "@/lib/data/site";
import { PRODUCT_SORTS, PRODUCTS_PER_PAGE, searchProducts, type ProductSort } from "@/lib/data/products";
import { firstParam, pageParam, priceParam, type SearchParams } from "@/lib/utils/params";

export const metadata: Metadata = {
  title: "Discover Products",
  description: "Browse every product curated by Shomii. Search, filter by category and price, and sort by what's new or popular.",
  alternates: { canonical: "/products" },
};

export default async function ProductsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const q = firstParam(sp.q);
  const category = firstParam(sp.category);
  let min = priceParam(sp.min);
  let max = priceParam(sp.max);
  if (min !== undefined && max !== undefined && min > max) [min, max] = [max, min];
  const sortRaw = firstParam(sp.sort) as ProductSort;
  const sort: ProductSort = PRODUCT_SORTS.some((s) => s.value === sortRaw) ? sortRaw : "newest";
  const page = pageParam(sp.page);

  const [categories, result] = await Promise.all([
    getCategories(),
    searchProducts({ q, category, min, max, sort, page }),
  ]);

  const activeCategory = categories.find((c) => c.slug === category);

  const hrefFor = (p: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category) params.set("category", category);
    if (min !== undefined) params.set("min", String(min));
    if (max !== undefined) params.set("max", String(max));
    if (sort !== "newest") params.set("sort", sort);
    if (p > 1) params.set("page", String(p));
    const s = params.toString();
    return s ? `/products?${s}` : "/products";
  };

  return (
    <Container className="pt-12 pb-8 sm:pt-16">
      <header className="mb-8 max-w-2xl">
        <p className="mb-2 text-xs font-semibold tracking-[0.16em] text-brand-strong uppercase">Discover</p>
        <h1 className="text-4xl font-semibold tracking-[-0.04em] text-ink sm:text-5xl">
          {activeCategory ? activeCategory.name : "All products"}
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">
          {activeCategory?.description ?? "Every pick on Shomii, chosen for quality and value."}
        </p>
      </header>

      {/* key remounts the uncontrolled inputs when the URL changes (e.g. "Clear filters"). */}
      <ProductFilters
        key={`${q}|${category}|${min ?? ""}|${max ?? ""}|${sort}`}
        categories={categories}
        sorts={PRODUCT_SORTS}
        current={{
          q,
          category,
          min: min !== undefined ? String(min) : "",
          max: max !== undefined ? String(max) : "",
          sort,
        }}
      />

      <div className="mt-8 mb-6 flex items-center justify-between text-sm text-muted" aria-live="polite">
        <p>
          {result.total === 0
            ? "No products found"
            : result.items.length === 0
              ? `${result.total} ${result.total === 1 ? "product" : "products"} in total`
              : `Showing ${(result.page - 1) * PRODUCTS_PER_PAGE + 1}–${(result.page - 1) * PRODUCTS_PER_PAGE + result.items.length} of ${result.total} ${result.total === 1 ? "product" : "products"}`}
          {q && (
            <>
              {" "}
              for <span className="font-medium text-ink">&ldquo;{q}&rdquo;</span>
            </>
          )}
        </p>
      </div>

      {result.items.length > 0 ? (
        <>
          <ProductGrid products={result.items} priorityCount={4} />
          <div className="mt-14">
            <Pagination page={result.page} pageCount={result.pageCount} hrefFor={hrefFor} />
          </div>
        </>
      ) : (
        <EmptyState
          icon={SearchX}
          title="Nothing matches those filters"
          description={
            result.page > 1 && result.total > 0
              ? "That page doesn't exist. Try the first page of results."
              : "Try a different search term, widen the price range, or pick another category."
          }
          action={
            <Link href="/products" className="btn-outline">
              Clear all filters
            </Link>
          }
        />
      )}
    </Container>
  );
}
