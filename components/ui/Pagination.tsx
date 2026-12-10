import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils/cn";

function pageList(page: number, pageCount: number): (number | "gap")[] {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, i) => i + 1);
  const pages = new Set([1, pageCount, page - 1, page, page + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= pageCount).sort((a, b) => a - b);
  const out: (number | "gap")[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push("gap");
    out.push(p);
  });
  return out;
}

export function Pagination({
  page,
  pageCount,
  hrefFor,
  tone = "light",
}: {
  page: number;
  pageCount: number;
  hrefFor: (page: number) => string;
  tone?: "light" | "dark";
}) {
  if (pageCount <= 1) return null;
  const dark = tone === "dark";
  const base = "flex h-10 min-w-10 items-center justify-center rounded-full px-3 text-sm transition-colors";
  const idle = dark ? "text-night-muted hover:bg-night-raised hover:text-night-text" : "text-ink-soft hover:bg-hover hover:text-ink";
  const active = dark ? "bg-brand text-night font-medium" : "bg-inverse text-on-inverse font-medium";
  const disabled = "pointer-events-none opacity-30";

  return (
    <nav aria-label="Pagination" className="flex items-center justify-center gap-1">
      <Link
        href={hrefFor(page - 1)}
        aria-label="Previous page"
        aria-disabled={page <= 1}
        tabIndex={page <= 1 ? -1 : undefined}
        className={cn(base, idle, page <= 1 && disabled)}
      >
        <ChevronLeft className="h-4 w-4" aria-hidden />
      </Link>
      {pageList(page, pageCount).map((p, i) =>
        p === "gap" ? (
          <span key={`gap-${i}`} className={cn(base, dark ? "text-night-muted" : "text-muted")} aria-hidden>
            …
          </span>
        ) : (
          <Link
            key={p}
            href={hrefFor(p)}
            aria-current={p === page ? "page" : undefined}
            aria-label={`Page ${p}`}
            className={cn(base, p === page ? active : idle)}
          >
            {p}
          </Link>
        ),
      )}
      <Link
        href={hrefFor(page + 1)}
        aria-label="Next page"
        aria-disabled={page >= pageCount}
        tabIndex={page >= pageCount ? -1 : undefined}
        className={cn(base, idle, page >= pageCount && disabled)}
      >
        <ChevronRight className="h-4 w-4" aria-hidden />
      </Link>
    </nav>
  );
}
