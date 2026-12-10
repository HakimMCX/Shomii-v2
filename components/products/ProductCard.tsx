import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { AppImage } from "@/components/ui/AppImage";
import { PriceTag } from "@/components/products/PriceTag";
import type { ProductSummary } from "@/types";

export function ProductCard({ product, priority = false }: { product: ProductSummary; priority?: boolean }) {
  const href = `/products/${product.slug}`;
  return (
    <article className="group flex flex-col">
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden
        className="relative block aspect-square overflow-hidden rounded-[var(--radius-card)] border border-line/70 bg-white"
      >
        <AppImage
          src={product.main_image}
          alt=""
          fill
          priority={priority}
          sizes="(min-width: 1280px) 300px, (min-width: 1024px) 25vw, 50vw"
          className="object-contain p-5 transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
        {product.is_featured && (
          <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-ink/90 px-2.5 py-1 text-[11px] font-medium text-white">
            <Sparkles className="h-3 w-3" aria-hidden /> Featured
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col pt-4">
        {product.category && (
          <p className="text-[11px] font-medium tracking-[0.12em] text-muted uppercase">{product.category.name}</p>
        )}
        <h3 className="mt-1 line-clamp-2 text-[15px] leading-snug font-medium text-ink">
          <Link href={href} className="hover:underline hover:decoration-neutral-300 hover:underline-offset-4">
            {product.name}
          </Link>
        </h3>
        <div className="mt-2">
          <PriceTag price={product.price} originalPrice={product.original_price} currency={product.currency} />
        </div>
        <div className="mt-auto pt-4">
          <Link
            href={href}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-1.5 text-xs font-medium text-ink transition-colors hover:border-ink"
            aria-label={`View product: ${product.name}`}
          >
            View Product <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function ProductGrid({ products, priorityCount = 0 }: { products: ProductSummary[]; priorityCount?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} priority={i < priorityCount} />
      ))}
    </div>
  );
}
