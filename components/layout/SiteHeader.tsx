"use client";

import Link from "next/link";
import Form from "next/form";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, Search, X } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { cn } from "@/lib/utils/cn";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Discover" },
  { href: "/collections", label: "Collections" },
  { href: "/about", label: "About" },
];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

const iconBtn =
  "flex h-10 w-10 items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-hover hover:text-ink";

export function SiteHeader({ logoUrl, siteName }: { logoUrl: string | null; siteName: string }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuTop, setMenuTop] = useState(80);
  const searchRef = useRef<HTMLDialogElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  function toggleMenu() {
    // The menu is a viewport overlay that starts just below the floating header.
    if (!menuOpen && headerRef.current) setMenuTop(Math.max(0, headerRef.current.getBoundingClientRect().bottom + 8));
    setMenuOpen((v) => !v);
  }

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  function openSearch() {
    setMenuOpen(false);
    searchRef.current?.showModal();
  }

  return (
    <>
      <header ref={headerRef} className="sticky top-3 z-40 px-3 sm:top-4 sm:px-6">
        <div className="glass-strong mx-auto flex h-16 w-full max-w-6xl items-center justify-between rounded-full pr-2 pl-5">
          <Link href="/" className="rounded-full" aria-label={`${siteName} home`} onClick={() => setMenuOpen(false)}>
            <Logo imageUrl={logoUrl} siteName={siteName} />
          </Link>

          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex items-center gap-1 rounded-full border border-line bg-hover/40 p-1">
              {NAV.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "block rounded-full px-4 py-1.5 text-sm transition-all",
                        active
                          ? "bg-inverse font-medium text-on-inverse shadow-[0_6px_20px_-8px_rgb(0_0_0/0.6)]"
                          : "text-ink-soft hover:bg-hover hover:text-ink",
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-0.5">
            <button type="button" onClick={openSearch} className={iconBtn} aria-label="Search products">
              <Search className="h-[18px] w-[18px]" aria-hidden />
            </button>
            <ThemeToggle />
            <button
              type="button"
              onClick={toggleMenu}
              className={cn(iconBtn, "md:hidden")}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
            >
              {menuOpen ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
            </button>
          </div>
        </div>
      </header>

      {/* Outside <header>: its backdrop-filter would otherwise trap this fixed overlay. */}
      {menuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          style={{ top: menuTop }}
          className="glass-strong animate-fade-up fixed inset-x-3 bottom-3 z-40 overflow-y-auto rounded-[2rem] px-4 pt-5 pb-8 md:hidden"
        >
          <ul className="space-y-1">
            {NAV.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "block rounded-2xl px-4 py-3.5 text-2xl tracking-tight transition-colors",
                      active ? "bg-hover font-medium text-ink ring-1 ring-line" : "text-ink-soft",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <button type="button" onClick={openSearch} className="btn-outline mt-6 w-full">
            <Search className="h-4 w-4" aria-hidden /> Search products
          </button>
        </nav>
      )}

      <dialog
        ref={searchRef}
        aria-label="Search products"
        className="glass-strong m-0 mx-auto mt-[12vh] w-[calc(100%-2.5rem)] max-w-xl rounded-[1.75rem] p-0 text-ink backdrop:bg-black/40 backdrop:backdrop-blur-md"
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <Form action="/products" onSubmit={() => searchRef.current?.close()} className="flex items-center gap-3 p-3">
          <Search className="ml-2 h-5 w-5 shrink-0 text-muted" aria-hidden />
          <label htmlFor="site-search" className="sr-only">
            Search products by name
          </label>
          <input
            id="site-search"
            name="q"
            type="search"
            autoFocus
            maxLength={100}
            placeholder="Search products..."
            className="h-12 min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-muted"
          />
          <button type="submit" className="btn-brand">
            Search
          </button>
        </Form>
      </dialog>
    </>
  );
}
