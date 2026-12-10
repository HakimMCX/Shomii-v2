import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  tone = "light",
  className,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
  tone?: "light" | "dark";
  className?: string;
}) {
  const dark = tone === "dark";
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-[var(--radius-card)] border border-dashed px-6 py-16 text-center",
        dark ? "border-night-line bg-night-panel/60" : "border-line bg-surface",
        className,
      )}
    >
      <span
        className={cn(
          "mb-4 flex h-12 w-12 items-center justify-center rounded-full",
          dark ? "bg-night-raised text-brand" : "bg-brand-soft text-brand-strong",
        )}
      >
        <Icon className="h-5 w-5" aria-hidden />
      </span>
      <h3 className={cn("text-base font-semibold", dark ? "text-night-text" : "text-ink")}>{title}</h3>
      {description && (
        <p className={cn("mt-1.5 max-w-sm text-sm", dark ? "text-night-muted" : "text-muted")}>{description}</p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
