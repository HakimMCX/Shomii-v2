import { discountPercent, formatPrice } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

export function PriceTag({
  price,
  originalPrice,
  currency,
  size = "md",
  showDiscount = true,
}: {
  price: number | null;
  originalPrice: number | null;
  currency: string;
  size?: "md" | "lg";
  showDiscount?: boolean;
}) {
  const current = formatPrice(price, currency);
  const discount = discountPercent(price, originalPrice);
  const original = discount ? formatPrice(originalPrice, currency) : null;

  if (!current) return <span className="text-sm text-muted">Price not listed</span>;

  return (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
      <span className={cn("font-semibold tracking-tight text-ink", size === "lg" ? "text-3xl" : "text-[15px]")}>
        {current}
      </span>
      {original && (
        <span className={cn("text-muted line-through", size === "lg" ? "text-base" : "text-xs")}>
          <span className="sr-only">Original price </span>
          {original}
        </span>
      )}
      {showDiscount && discount && (
        <span
          className={cn(
            "rounded-full bg-brand-soft font-medium text-brand-deep",
            size === "lg" ? "px-2.5 py-1 text-sm" : "px-2 py-0.5 text-[11px]",
          )}
        >
          -{discount}%
        </span>
      )}
    </div>
  );
}
