import Link from "next/link";
import { ArrowUpRight, Check, ChevronRight, Info, Minus, Quote } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ProductGallery } from "@/components/products/ProductGallery";
import { PriceTag } from "@/components/products/PriceTag";
import { ProductGrid } from "@/components/products/ProductCard";
import type { ProductDetail, ProductSummary } from "@/types";

function Paragraphs({ text }: { text: string }) {
  // Plain text only. Blank lines become paragraphs; no HTML is rendered.
  return (
    <>
      {text
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean)
        .map((p, i) => (
          <p key={i} className="whitespace-pre-line">
            {p}
          </p>
        ))}
    </>
  );
}

export function ProductDetailView({
  product,
  related,
  preview = false,
}: {
  product: ProductDetail;
  related: ProductSummary[];
  preview?: boolean;
}) {
  const gallery = [product.main_image, ...product.images].filter(
    (src, i, arr): src is string => Boolean(src) && arr.indexOf(src) === i,
  );
  const canBuy = product.affiliate_status === "active" && product.affiliate_url_present;

  return (
    <>
      <Container className="pt-6 sm:pt-10">
        <nav aria-label="Breadcrumb" className="mb-6 text-xs text-muted">
          <ol className="flex flex-wrap items-center gap-1">
            <li>
              <Link href="/" className="hover:text-ink">
                Home
              </Link>
            </li>
            <li className="flex items-center gap-1">
              <ChevronRight className="h-3 w-3" aria-hidden />
              <Link href="/products" className="hover:text-ink">
                Discover
              </Link>
            </li>
            {product.category && (
              <li className="flex items-center gap-1">
                <ChevronRight className="h-3 w-3" aria-hidden />
                <Link href={`/products?category=${product.category.slug}`} className="hover:text-ink">
                  {product.category.name}
                </Link>
              </li>
            )}
            <li className="flex min-w-0 items-center gap-1 text-ink" aria-current="page">
              <ChevronRight className="h-3 w-3 shrink-0 text-muted" aria-hidden />
              <span className="max-w-[16rem] truncate">{product.name}</span>
            </li>
          </ol>
        </nav>

        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <ProductGallery images={gallery} name={product.name} />

          <div className="lg:sticky lg:top-28 lg:self-start">
            {product.category && (
              <Link
                href={`/products?category=${product.category.slug}`}
                className="text-xs font-semibold tracking-[0.14em] text-brand-strong uppercase hover:underline"
              >
                {product.category.name}
              </Link>
            )}
            <h1 className="mt-2 text-3xl leading-tight font-semibold tracking-[-0.035em] text-ink sm:text-[2.6rem]">
              {product.name}
            </h1>
            {product.short_description && (
              <p className="mt-4 text-[17px] leading-relaxed text-muted">{product.short_description}</p>
            )}

            <div className="mt-6">
              <PriceTag price={product.price} originalPrice={product.original_price} currency={product.currency} size="lg" />
              <p className="mt-2 text-xs text-muted">
                Price shown is as last checked by Shomii and may change. The final price is on the merchant&apos;s site.
              </p>
            </div>

            <div className="glass mt-7 rounded-[var(--radius-card)] p-5">
              {canBuy ? (
                preview ? (
                  <div>
                    <span className="btn-brand h-12 w-full cursor-not-allowed text-[15px] opacity-70">
                      View Deal <ArrowUpRight className="h-4 w-4" aria-hidden />
                    </span>
                    <p className="mt-2 text-center text-xs text-muted">Preview mode: the deal button is disabled.</p>
                  </div>
                ) : (
                  <a
                    href={`/go/${product.id}`}
                    target="_blank"
                    rel="sponsored nofollow noopener noreferrer"
                    className="btn-brand h-12 w-full text-[15px]"
                  >
                    View Deal{product.merchant_name ? ` on ${product.merchant_name}` : ""}
                    <ArrowUpRight className="h-4 w-4" aria-hidden />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                )
              ) : (
                <p className="flex items-center gap-2 text-sm text-muted">
                  <Info className="h-4 w-4 shrink-0" aria-hidden /> This deal isn&apos;t available right now.
                </p>
              )}
              <p className="mt-3 text-xs leading-relaxed text-muted">
                Shomii may earn a commission if you buy through this link, at no extra cost to you.{" "}
                <Link href="/affiliate-disclosure" className="underline underline-offset-2 hover:text-ink">
                  How this works
                </Link>
              </p>
            </div>

            {product.specifications.length > 0 && (
              <section className="mt-8" aria-labelledby="specs-heading">
                <h2 id="specs-heading" className="text-sm font-semibold text-ink">
                  Specifications
                </h2>
                <dl className="glass mt-3 divide-y divide-line overflow-hidden rounded-[var(--radius-card)] text-sm">
                  {product.specifications.map((s, i) => (
                    <div key={`${s.label}-${i}`} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 px-4 py-3">
                      <dt className="text-muted">{s.label}</dt>
                      <dd className="text-ink">{s.value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}
          </div>
        </div>
      </Container>

      <Container className="mt-16 grid gap-12 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-16">
        <div className="space-y-12">
          {product.recommendation && (
            <section aria-labelledby="why-heading" className="glass relative overflow-hidden rounded-[1.75rem] p-7 sm:p-10">
              <div aria-hidden className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-brand/25 blur-3xl" /><Quote className="absolute top-7 right-7 h-8 w-8 text-brand/50" aria-hidden />
              <h2 id="why-heading" className="relative text-xs font-semibold tracking-[0.16em] text-brand-strong uppercase">
                Why we recommend it
              </h2>
              <div className="relative mt-4 space-y-4 text-lg leading-relaxed text-ink">
                <Paragraphs text={product.recommendation} />
              </div>
            </section>
          )}

          {product.description && (
            <section aria-labelledby="about-heading">
              <h2 id="about-heading" className="text-2xl font-semibold tracking-tight text-ink">
                About this product
              </h2>
              <div className="mt-4 space-y-4 text-[15px] leading-relaxed text-ink-soft">
                <Paragraphs text={product.description} />
              </div>
            </section>
          )}
        </div>

        {(product.pros.length > 0 || product.cons.length > 0) && (
          <div className="space-y-6">
            {product.pros.length > 0 && (
              <section aria-labelledby="pros-heading" className="glass rounded-[var(--radius-card)] p-6">
                <h2 id="pros-heading" className="text-sm font-semibold text-ink">
                  What we like
                </h2>
                <ul className="mt-4 space-y-3">
                  {product.pros.map((p, i) => (
                    <li key={i} className="flex gap-3 text-sm leading-relaxed text-ink-soft">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-400 light:text-emerald-600">
                        <Check className="h-3 w-3" aria-hidden />
                      </span>
                      {p}
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {product.cons.length > 0 && (
              <section aria-labelledby="cons-heading" className="glass rounded-[var(--radius-card)] p-6">
                <h2 id="cons-heading" className="text-sm font-semibold text-ink">
                  Worth knowing
                </h2>
                <ul className="mt-4 space-y-3">
                  {product.cons.map((c, i) => (
                    <li key={i} className="flex gap-3 text-sm leading-relaxed text-ink-soft">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-hover text-muted">
                        <Minus className="h-3 w-3" aria-hidden />
                      </span>
                      {c}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}
      </Container>

      {related.length > 0 && (
        <Container as="section" className="mt-24">
          <SectionHeader title="You might also like" href="/products" linkLabel="Browse all" />
          <ProductGrid products={related} />
        </Container>
      )}
    </>
  );
}
