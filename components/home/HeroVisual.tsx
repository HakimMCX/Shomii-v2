import Link from "next/link";
import { AppImage } from "@/components/ui/AppImage";
import { formatPrice } from "@/lib/utils/format";
import type { ProductSummary } from "@/types";

/** Large teal shopping bag illustration (matches the Shomii logo artwork). */
function HeroBag() {
  return (
    <svg viewBox="0 0 400 440" className="h-full w-full drop-shadow-[0_40px_50px_rgba(11,122,133,0.25)]" aria-hidden>
      <defs>
        <linearGradient id="hero-front" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5bd6de" />
          <stop offset="0.55" stopColor="#2cc0cb" />
          <stop offset="1" stopColor="#1aa7b2" />
        </linearGradient>
        <linearGradient id="hero-side" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#139aa5" />
          <stop offset="1" stopColor="#22b3be" />
        </linearGradient>
        <linearGradient id="hero-shine" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.45" />
          <stop offset="0.4" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* handles */}
      <path d="M150 150 C150 60, 230 60, 230 150" fill="none" stroke="#eef1f3" strokeWidth="13" strokeLinecap="round" />
      <path d="M185 150 C185 50, 275 50, 275 150" fill="none" stroke="#ffffff" strokeWidth="13" strokeLinecap="round" />
      {/* side panel */}
      <path d="M78 140 L120 150 L120 405 L84 380 Z" fill="url(#hero-side)" />
      {/* front panel */}
      <path d="M120 150 L330 140 L322 400 L120 405 Z" fill="url(#hero-front)" />
      <path d="M120 150 L330 140 L322 400 L120 405 Z" fill="url(#hero-shine)" />
      {/* top rim */}
      <path d="M78 140 L120 150 L330 140 L290 132 Z" fill="#7fe0e6" />
      {/* eyelets */}
      <circle cx="152" cy="170" r="6" fill="#0e6f78" />
      <circle cx="275" cy="166" r="6" fill="#0e6f78" />
      {/* dollar sign */}
      <g transform="translate(222 290)" fill="#ffffff">
        <rect x="-8" y="-98" width="16" height="196" rx="3" />
        <path d="M58 -48 C46 -70 24 -80 -2 -80 C-40 -80 -62 -60 -62 -32 C-62 2 -32 12 2 20 C30 27 42 34 42 48 C42 62 26 72 2 72 C-22 72 -42 60 -52 40 L-74 54 C-60 82 -30 98 2 98 C44 98 70 76 70 46 C70 10 40 -2 6 -10 C-22 -16 -34 -22 -34 -36 C-34 -50 -20 -58 0 -58 C18 -58 32 -50 40 -36 Z" />
      </g>
    </svg>
  );
}

export function HeroVisual({ products }: { products: ProductSummary[] }) {
  const [first, second] = products;
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[520px]">
      <div className="absolute inset-[8%] rounded-full bg-gradient-to-br from-brand-soft via-white to-transparent" />
      <div className="animate-float absolute inset-[14%]">
        <HeroBag />
      </div>

      {first && (
        <Link
          href={`/products/${first.slug}`}
          className="animate-fade-up absolute top-[6%] left-0 flex w-48 items-center gap-3 rounded-2xl border border-line bg-white/95 p-2.5 shadow-[0_12px_30px_-12px_rgba(0,0,0,0.2)] transition-transform hover:-translate-y-0.5 sm:w-56"
        >
          <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-neutral-50">
            <AppImage src={first.main_image} alt="" fill sizes="48px" className="object-contain p-1" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-xs font-medium text-ink">{first.name}</span>
            <span className="block text-xs text-muted">{formatPrice(first.price, first.currency) ?? "View details"}</span>
          </span>
        </Link>
      )}
      {second && (
        <Link
          href={`/products/${second.slug}`}
          className="animate-fade-up absolute right-0 bottom-[10%] flex w-48 items-center gap-3 rounded-2xl border border-line bg-white/95 p-2.5 shadow-[0_12px_30px_-12px_rgba(0,0,0,0.2)] [animation-delay:150ms] transition-transform hover:-translate-y-0.5 sm:w-56"
        >
          <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-neutral-50">
            <AppImage src={second.main_image} alt="" fill sizes="48px" className="object-contain p-1" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-xs font-medium text-ink">{second.name}</span>
            <span className="block text-xs text-muted">
              {formatPrice(second.price, second.currency) ?? "View details"}
            </span>
          </span>
        </Link>
      )}
    </div>
  );
}
