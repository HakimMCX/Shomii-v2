"use client";

import Link from "next/link";
import Form from "next/form";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, Search, X } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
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

export function SiteHeader({ logoUrl, siteName }: { logoUrl: string | null; siteName: string }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuTop, setMenuTop] = useState(64);
  const searchRef = useRef<HTMLDialogElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  function toggleMenu() {
    // The menu is a viewport overlay that starts just below the header,
    // wherever the header currently is (a notice banner can sit above it).
    if (!menuOpen && headerRef.current) setMenuTop(Math.max(0, headerRef.current.getBoundingClientRect().bottom));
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
    <header ref={headerRef} className="sticky top-0 z-40 border-b border-line/80 bg-canvas/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link href="/" className="rounded-lg" aria-label={`${siteName} home`} onClick={() => setMenuOpen(false)}>
          <Logo imageUrl={logoUrl} siteName={siteName} />
        </Link>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(pathname, item.href) ? "page" : undefined}
                  className={cn(
                    "rounded-full px-4 py-2 text-sm transition-colors",
                    isActive(pathname, item.href)
                      ? "bg-ink text-white"
                      : "text-neutral-600 hover:bg-neutral-100 hover:text-ink",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={openSearch}
            className="flex h-10 w-10 items-center justify-center rounded-full text-neutral-700 transition-colors hover:bg-neutral-100"
            aria-label="Search products"
          >
            <Search className="h-[18px] w-[18px]" aria-hidden />
          </button>
          <button
            type="button"
            onClick={toggleMenu}
            className="flex h-10 w-10 items-center justify-center rounded-full text-neutral-700 transition-colors hover:bg-neutral-100 md:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
          >
            {menuOpen ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
          </button>
        </div>
      </div>
    </header>

      {/* Rendered outside <header>: its backdrop-filter would otherwise become the
          containing block for this fixed overlay and collapse it to the header's height. */}
      {menuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          style={{ top: menuTop }}
          className="animate-fade-up fixed inset-x-0 bottom-0 z-40 overflow-y-auto bg-canvas px-5 pt-6 pb-10 md:hidden"
        >
          <ul className="space-y-1">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={isActive(pathname, item.href) ? "page" : undefined}
                  className={cn(
                    "block rounded-2xl px-4 py-3.5 text-2xl tracking-tight",
                    isActive(pathname, item.href) ? "bg-white font-medium text-ink shadow-sm" : "text-neutral-600",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <button type="button" onClick={openSearch} className="btn-outline mt-6 w-full">
            <Search className="h-4 w-4" aria-hidden /> Search products
          </button>
        </nav>
      )}

      <dialog
        ref={searchRef}
        aria-label="Search products"
        className="m-0 mx-auto mt-[12vh] w-[calc(100%-2.5rem)] max-w-xl rounded-3xl border border-line bg-surface p-0 shadow-2xl backdrop:bg-neutral-900/30 backdrop:backdrop-blur-sm"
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
            className="h-12 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-neutral-400"
          />
          <button type="submit" className="btn-primary">
            Search
          </button>
        </Form>
      </dialog>
    </>
  );
}
