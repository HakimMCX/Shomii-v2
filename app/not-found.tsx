import Link from "next/link";
import { Logo } from "@/components/brand/Logo";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <Link href="/" aria-label="Shomii home">
        <Logo />
      </Link>
      <p className="mt-12 text-xs font-semibold tracking-[0.16em] text-brand-strong uppercase">404</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">This page isn&apos;t here</h1>
      <p className="mt-3 max-w-md text-[15px] text-muted">
        It may have moved, or the product is no longer listed.
      </p>
      <div className="mt-8 flex gap-3">
        <Link href="/products" className="btn-primary">
          Explore products
        </Link>
        <Link href="/" className="btn-outline">
          Go home
        </Link>
      </div>
    </main>
  );
}
