import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { AppImage } from "@/components/ui/AppImage";
import type { CollectionSummary } from "@/types";

export function CollectionCard({ collection }: { collection: CollectionSummary }) {
  return (
    <Link
      href={`/collections/${collection.slug}`}
      className="group relative flex flex-col overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface transition-shadow duration-300 hover:shadow-[0_18px_40px_-24px_rgba(0,0,0,0.25)]"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-neutral-100">
        <AppImage
          src={collection.cover_image}
          alt=""
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          fallbackClassName="bg-gradient-to-br from-brand-soft to-neutral-100 text-brand/40"
        />
      </div>
      <div className="flex flex-1 items-start justify-between gap-4 p-5">
        <div className="min-w-0">
          <h3 className="text-lg font-semibold tracking-tight text-ink">{collection.title}</h3>
          {collection.description && (
            <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted">{collection.description}</p>
          )}
          <p className="mt-3 text-xs font-medium text-neutral-500">
            {collection.product_count} {collection.product_count === 1 ? "product" : "products"}
          </p>
        </div>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line transition-colors group-hover:border-ink group-hover:bg-ink group-hover:text-white">
          <ArrowUpRight className="h-4 w-4" aria-hidden />
        </span>
      </div>
    </Link>
  );
}
