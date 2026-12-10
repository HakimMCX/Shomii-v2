import Link from "next/link";
import { ArrowUpRight, Layers } from "lucide-react";
import { AppImage } from "@/components/ui/AppImage";
import type { CollectionSummary } from "@/types";

export function CollectionCard({ collection }: { collection: CollectionSummary }) {
  return (
    <Link
      href={`/collections/${collection.slug}`}
      className="glass group relative flex flex-col overflow-hidden rounded-[var(--radius-card)] p-2.5 transition-all duration-300 hover:-translate-y-1 hover:border-line-strong"
    >
      <div className="relative aspect-[16/10] overflow-hidden rounded-[1.1rem]">
        {collection.cover_image ? (
          <AppImage
            src={collection.cover_image}
            alt=""
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(80%_80%_at_30%_20%,rgb(44_192_203/0.35),transparent_70%),radial-gradient(70%_70%_at_80%_80%,rgb(129_140_248/0.3),transparent_70%)]">
            <Layers className="h-10 w-10 text-ink/30" aria-hidden />
          </div>
        )}
        {/* Glass caption pill over the image */}
        <span className="absolute bottom-3 left-3 rounded-full bg-[#07080d]/60 px-3 py-1 text-xs font-medium text-white backdrop-blur-md">
          {collection.product_count} {collection.product_count === 1 ? "product" : "products"}
        </span>
      </div>
      <div className="flex flex-1 items-start justify-between gap-4 px-3 pt-4 pb-3">
        <div className="min-w-0">
          <h3 className="text-lg font-semibold tracking-tight text-ink">{collection.title}</h3>
          {collection.description && (
            <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted">{collection.description}</p>
          )}
        </div>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-hover text-ink transition-colors group-hover:border-transparent group-hover:bg-brand group-hover:text-[#031a1d]">
          <ArrowUpRight className="h-4 w-4" aria-hidden />
        </span>
      </div>
    </Link>
  );
}
