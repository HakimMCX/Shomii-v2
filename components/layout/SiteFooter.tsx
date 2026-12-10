import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import type { SiteSettings } from "@/types";

const COLUMNS = [
  {
    title: "Explore",
    links: [
      { href: "/products", label: "Discover" },
      { href: "/collections", label: "Collections" },
      { href: "/about", label: "About" },
    ],
  },
  {
    title: "Support",
    links: [
      { href: "/contact", label: "Contact" },
      { href: "/affiliate-disclosure", label: "Affiliate Disclosure" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/privacy", label: "Privacy Policy" },
      { href: "/terms", label: "Terms of Use" },
    ],
  },
];

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-28 px-3 pb-6 sm:px-6">
      <div className="glass mx-auto w-full max-w-6xl rounded-[2rem] px-6 py-12 sm:px-10">
        <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div className="max-w-xs">
            <Link href="/" aria-label={`${settings.site_name} home`} className="inline-block rounded-lg">
              <Logo imageUrl={settings.logo_url} siteName={settings.site_name} />
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              {settings.tagline ?? "Only Quality, Always Worth It."} Hand-picked products, honest notes and clear
              prices, so you can shop smart.
            </p>
          </div>
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h2 className="text-xs font-semibold tracking-[0.14em] text-muted uppercase">{col.title}</h2>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-sm text-ink-soft transition-colors hover:text-brand-strong">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col gap-3 border-t border-line pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {year} {settings.site_name}. All rights reserved.
          </p>
          <p>
            Shomii may earn a commission from qualifying purchases.{" "}
            <Link href="/affiliate-disclosure" className="underline underline-offset-2 hover:text-ink">
              Learn more
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
