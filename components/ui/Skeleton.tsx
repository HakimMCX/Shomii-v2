import { cn } from "@/lib/utils/cn";

export function Skeleton({ className, dark = false }: { className?: string; dark?: boolean }) {
  return (
    <div aria-hidden className={cn("animate-pulse rounded-lg", dark ? "bg-night-raised" : "bg-hover", className)} />
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="glass space-y-3 rounded-[var(--radius-card)] p-2.5">
      <Skeleton className="aspect-square w-full rounded-[1.1rem]" />
      <div className="space-y-2.5 px-2 pt-1 pb-3">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-24" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4" role="status" aria-label="Loading products">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}
