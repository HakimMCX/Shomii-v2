"use client";

import { Moon, Sun } from "lucide-react";
import { THEME_STORAGE_KEY, type Theme } from "@/lib/theme";
import { cn } from "@/lib/utils/cn";

/**
 * Switches between dark (default) and light. The current theme lives on
 * <html data-theme>, set before paint by the script in the root layout, so
 * this button keeps no React state and both icons are rendered; CSS shows the
 * right one. That avoids a hydration mismatch on statically cached pages.
 */
export function ThemeToggle({ className }: { className?: string }) {
  function toggle() {
    const root = document.documentElement;
    const next: Theme = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = next;
    root.style.colorScheme = next;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Private mode or storage disabled: the choice lasts for this page only.
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      title="Switch light / dark mode"
      className={cn(
        "flex h-10 w-10 items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-hover hover:text-ink",
        className,
      )}
    >
      {/* In dark mode show the sun (go light); in light mode show the moon. */}
      <Sun className="h-[18px] w-[18px] light:hidden" aria-hidden />
      <Moon className="hidden h-[18px] w-[18px] light:block" aria-hidden />
      <span className="sr-only light:hidden">Switch to light mode</span>
      <span className="sr-only hidden light:inline">Switch to dark mode</span>
    </button>
  );
}
