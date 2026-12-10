import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { formatNumber } from "@/lib/utils/format";

export function PageHeader({
  title,
  description,
  actions,
  back,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  back?: { href: string; label: string };
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {back && (
          <Link href={back.href} className="mb-2 inline-block text-xs text-night-muted hover:text-night-text">
            &larr; {back.label}
          </Link>
        )}
        <h1 className="truncate text-2xl font-semibold tracking-tight sm:text-[1.75rem]">{title}</h1>
        {description && <p className="mt-1 text-sm text-night-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  highlight = false,
}: {
  label: string;
  value: number;
  hint?: string;
  icon: LucideIcon;
  highlight?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border p-5",
        highlight
          ? "border-brand/40 bg-gradient-to-br from-[#0f5b63] via-[#0d3f46] to-night-panel"
          : "border-night-line bg-night-panel",
      )}
    >
      <div className="flex items-start justify-between">
        <p className={cn("text-sm", highlight ? "text-cyan-100/80" : "text-night-muted")}>{label}</p>
        <span
          className={cn(
            "flex h-9 w-9 items-center justify-center rounded-full",
            highlight ? "bg-white/15 text-white" : "bg-night-raised text-brand",
          )}
        >
          <Icon className="h-4 w-4" aria-hidden />
        </span>
      </div>
      <p className="mt-3 text-3xl font-semibold tracking-tight tabular-nums">{formatNumber(value)}</p>
      {hint && <p className={cn("mt-1 text-xs", highlight ? "text-cyan-100/70" : "text-night-muted")}>{hint}</p>}
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    published: "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30",
    draft: "bg-amber-500/10 text-amber-200 ring-amber-500/25",
    scheduled: "bg-sky-500/10 text-sky-200 ring-sky-500/25",
    active: "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30",
    inactive: "bg-neutral-500/15 text-neutral-300 ring-neutral-500/30",
    new: "bg-brand/15 text-brand ring-brand/30",
    read: "bg-neutral-500/15 text-neutral-300 ring-neutral-500/30",
    archived: "bg-neutral-500/10 text-neutral-400 ring-neutral-500/20",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ring-1 ring-inset",
        map[status] ?? map.inactive,
      )}
    >
      {status}
    </span>
  );
}

export function Card({
  title,
  description,
  action,
  children,
  className,
  bodyClassName,
}: {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={cn("a-card", className)}>
      {(title || action) && (
        <div className="flex items-start justify-between gap-4 border-b border-night-line px-5 py-4">
          <div>
            {title && <h2 className="text-sm font-semibold">{title}</h2>}
            {description && <p className="mt-0.5 text-xs text-night-muted">{description}</p>}
          </div>
          {action}
        </div>
      )}
      <div className={cn("p-5", bodyClassName)}>{children}</div>
    </section>
  );
}
