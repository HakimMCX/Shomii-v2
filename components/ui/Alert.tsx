import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const STYLES = {
  light: {
    success: "border-emerald-200 bg-emerald-50 text-emerald-800",
    error: "border-red-200 bg-red-50 text-red-700",
    info: "border-line bg-neutral-50 text-neutral-700",
  },
  dark: {
    success: "border-emerald-500/30 bg-emerald-500/10 text-emerald-200",
    error: "border-red-500/30 bg-red-500/10 text-red-200",
    info: "border-night-line bg-night-raised text-night-text",
  },
} as const;

const ICONS = { success: CheckCircle2, error: AlertCircle, info: Info };

export function Alert({
  kind,
  children,
  tone = "light",
  className,
}: {
  kind: "success" | "error" | "info";
  children: React.ReactNode;
  tone?: "light" | "dark";
  className?: string;
}) {
  const Icon = ICONS[kind];
  return (
    <div
      role={kind === "error" ? "alert" : "status"}
      className={cn("flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm", STYLES[tone][kind], className)}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
