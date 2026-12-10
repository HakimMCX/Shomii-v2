import { cn } from "@/lib/utils/cn";
import { AppImage } from "@/components/ui/AppImage";

/**
 * Teal shopping bag with a white "$", drawn as SVG so it stays sharp at any
 * size and needs no image request. Based on the Shomii bag artwork.
 */
export function BagMark({ className, title }: { className?: string; title?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <path
        d="M23 24v-6a9 9 0 0 1 18 0v6"
        fill="none"
        stroke="#c9ced2"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      <path d="M12.5 22.5h39l-2.6 33.2a3 3 0 0 1-3 2.8H18.1a3 3 0 0 1-3-2.8z" fill="#2cc0cb" />
      <path d="M12.5 22.5h39l-.35 4.5h-38.3z" fill="#1aa5b0" />
      <circle cx="23" cy="27.5" r="1.5" fill="#0e6f78" />
      <circle cx="41" cy="27.5" r="1.5" fill="#0e6f78" />
      <path
        d="M33.6 33.2v1.6c2 .3 3.5 1.3 4.2 2.9l-2.7 1.3c-.5-1-1.5-1.6-2.8-1.6-1.4 0-2.2.6-2.2 1.4 0 .9.8 1.2 2.6 1.6 2.9.6 5.3 1.5 5.3 4.4 0 2.2-1.7 3.7-4.4 4.1v1.7h-2.3v-1.7c-2.4-.3-4.1-1.5-4.9-3.4l2.8-1.3c.6 1.3 1.8 2 3.3 2 1.5 0 2.4-.6 2.4-1.5 0-1-.9-1.3-2.9-1.7-2.7-.6-5-1.4-5-4.3 0-2.1 1.6-3.6 4.3-4v-1.6z"
        fill="#ffffff"
      />
    </svg>
  );
}

export function Logo({
  className,
  tone = "dark",
  imageUrl,
  siteName = "Shomii",
}: {
  className?: string;
  tone?: "dark" | "light";
  /** Optional uploaded logo (Admin > Settings). Replaces the built-in mark and wordmark. */
  imageUrl?: string | null;
  siteName?: string;
}) {
  if (imageUrl) {
    return (
      <span className={cn("inline-flex items-center", className)}>
        <AppImage src={imageUrl} alt={siteName} width={140} height={36} className="h-8 w-auto object-contain" priority />
      </span>
    );
  }
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <BagMark className="h-7 w-7 shrink-0" />
      <span
        className={cn(
          "text-[1.35rem] font-semibold tracking-[-0.03em]",
          tone === "dark" ? "text-ink" : "text-night-text",
        )}
      >
        {siteName}
      </span>
    </span>
  );
}
