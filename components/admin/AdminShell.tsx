"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BarChart3,
  ExternalLink,
  FolderTree,
  Inbox,
  LayoutDashboard,
  Layers,
  LogOut,
  Mail,
  Menu,
  Package,
  Settings,
  X,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { ToastProvider } from "@/components/admin/Toast";
import { signOut } from "@/lib/actions/auth";
import { cn } from "@/lib/utils/cn";

const NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/collections", label: "Collections", icon: Layers },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/messages", label: "Messages", icon: Inbox },
  { href: "/admin/subscribers", label: "Subscribers", icon: Mail },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

function Nav({ pathname, onNavigate, newMessages }: { pathname: string; onNavigate?: () => void; newMessages: number }) {
  return (
    <nav aria-label="Admin">
      <ul className="space-y-1">
        {NAV.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={href}>
              <Link
                href={href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
                  active
                    ? "bg-gradient-to-r from-brand/20 to-brand/5 text-night-text ring-1 ring-brand/30"
                    : "text-night-muted hover:bg-night-raised hover:text-night-text",
                )}
              >
                <span
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-lg",
                    active ? "bg-brand text-night" : "bg-night-raised text-night-muted group-hover:text-night-text",
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden />
                </span>
                <span className="flex-1">{label}</span>
                {href === "/admin/messages" && newMessages > 0 && (
                  <span className="rounded-full bg-brand px-2 py-0.5 text-[11px] font-semibold text-night">
                    {newMessages}
                    <span className="sr-only"> new</span>
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function AdminShell({
  children,
  email,
  name,
  newMessages,
}: {
  children: React.ReactNode;
  email: string | null;
  name: string | null;
  newMessages: number;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const initial = (name ?? email ?? "A").trim().charAt(0).toUpperCase();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center px-5">
        <Link href="/admin" aria-label="Shomii admin home" onClick={() => setOpen(false)}>
          <Logo tone="light" />
        </Link>
      </div>
      <div className="flex-1 overflow-y-auto px-3 py-4">
        <Nav pathname={pathname} onNavigate={() => setOpen(false)} newMessages={newMessages} />
      </div>
      <div className="border-t border-night-line p-3">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-night-muted hover:bg-night-raised hover:text-night-text"
        >
          <ExternalLink className="h-4 w-4" aria-hidden /> View live site
          <span className="sr-only">(opens in a new tab)</span>
        </Link>
      </div>
    </div>
  );

  return (
    <ToastProvider>
      <div className="flex min-h-screen">
        <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-night-line bg-night-panel/60 lg:block">
          {sidebar}
        </aside>

        {open && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin navigation">
            <button
              type="button"
              className="absolute inset-0 bg-black/60"
              onClick={() => setOpen(false)}
              aria-label="Close navigation"
            />
            <aside className="animate-fade-up absolute inset-y-0 left-0 w-72 border-r border-night-line bg-night-panel">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="absolute top-4 right-3 rounded-full p-2 text-night-muted hover:bg-night-raised"
                aria-label="Close navigation"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
              {sidebar}
            </aside>
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-night-line bg-night/80 px-4 backdrop-blur-md sm:px-6">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="rounded-full p-2 text-night-muted hover:bg-night-raised lg:hidden"
              aria-label="Open navigation"
              aria-expanded={open}
            >
              <Menu className="h-5 w-5" aria-hidden />
            </button>
            <div className="hidden text-sm text-night-muted lg:block">Shomii Admin</div>
            <div className="flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="text-sm leading-tight font-medium">{name ?? "Admin"}</p>
                <p className="text-xs leading-tight text-night-muted">{email}</p>
              </div>
              <span
                className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-brand to-[#118d98] text-sm font-semibold text-night"
                aria-hidden
              >
                {initial}
              </span>
              <form action={signOut}>
                <button type="submit" className="a-btn-ghost px-3" aria-label="Sign out" title="Sign out">
                  <LogOut className="h-4 w-4" aria-hidden />
                  <span className="hidden sm:inline">Sign out</span>
                </button>
              </form>
            </div>
          </header>
          <main id="main" className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {children}
          </main>
        </div>
      </div>
    </ToastProvider>
  );
}
