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
  /** "light" = public site (follows the site theme); "dark" = admin panel. */
  tone?: "light" | "dark";
  className?: string;
}) {
  const admin = tone === "dark";
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-[var(--radius-card)] px-6 py-16 text-center",
        admin ? "border border-dashed border-night-line bg-night-panel/60" : "glass",
        className,
      )}
    >
      <span
        className={cn(
          "mb-4 flex h-12 w-12 items-center justify-center rounded-full",
          admin ? "bg-night-raised text-brand" : "bg-brand-soft text-brand-strong ring-1 ring-brand/25",
        )}
      >
        <Icon className="h-5 w-5" aria-hidden />
      </span>
      <h3 className={cn("text-base font-semibold", admin ? "text-night-text" : "text-ink")}>{title}</h3>
      {description && (
        <p className={cn("mt-1.5 max-w-sm text-sm", admin ? "text-night-muted" : "text-muted")}>{description}</p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
