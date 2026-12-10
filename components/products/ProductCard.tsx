import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { AppImage } from "@/components/ui/AppImage";
import { PriceTag } from "@/components/products/PriceTag";
import type { ProductSummary } from "@/types";

export function ProductCard({ product, priority = false }: { product: ProductSummary; priority?: boolean }) {
  const href = `/products/${product.slug}`;
  return (
    <article className="glass group relative flex flex-col rounded-[var(--radius-card)] p-2.5 transition-all duration-300 hover:-translate-y-1 hover:border-line-strong">
      {/* Soft teal glow on hover */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-px rounded-[var(--radius-card)] opacity-0 shadow-[0_0_0_1px_rgb(44_192_203/0.35),0_20px_60px_-20px_rgb(44_192_203/0.45)] transition-opacity duration-300 group-hover:opacity-100"
      />
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden
        className="glass-tile relative block aspect-square overflow-hidden rounded-[1.1rem]"
      >
        <AppImage
          src={product.main_image}
          alt=""
          fill
          priority={priority}
          sizes="(min-width: 1280px) 280px, (min-width: 1024px) 25vw, 50vw"
          className="object-contain p-5 transition-transform duration-500 ease-out group-hover:scale-[1.05]"
          fallbackClassName="bg-transparent text-neutral-300"
        />
        {product.is_featured && (
          <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-[#07080d]/80 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md">
            <Sparkles className="h-3 w-3 text-brand" aria-hidden /> Featured
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col px-2 pt-3.5 pb-2">
        {product.category && (
          <p className="text-[11px] font-medium tracking-[0.12em] text-muted uppercase">{product.category.name}</p>
        )}
        <h3 className="mt-1 line-clamp-2 text-[15px] leading-snug font-medium text-ink">
          <Link href={href} className="after:absolute after:inset-0 after:rounded-[var(--radius-card)] focus:outline-none">
            {product.name}
          </Link>
        </h3>
        <div className="mt-2">
          <PriceTag price={product.price} originalPrice={product.original_price} currency={product.currency} />
        </div>
        <div className="mt-auto pt-4">
          <span
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-hover px-3.5 py-1.5 text-xs font-medium text-ink transition-colors group-hover:border-brand/40 group-hover:text-brand-strong"
            aria-hidden
          >
            View Product <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </article>
  );
}

export function ProductGrid({ products, priorityCount = 0 }: { products: ProductSummary[]; priorityCount?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} priority={i < priorityCount} />
      ))}
    </div>
  );
}
