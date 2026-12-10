import Link from "next/link";
import { Logo } from "@/components/brand/Logo";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center px-5">
      <div className="sh-backdrop" aria-hidden />
      <div className="glass flex w-full max-w-lg flex-col items-center rounded-[2rem] px-6 py-14 text-center">
        <Link href="/" aria-label="Shomii home">
          <Logo />
        </Link>
        <p className="text-gradient mt-10 text-7xl font-semibold tracking-tighter">404</p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">This page isn&apos;t here</h1>
        <p className="mt-3 max-w-md text-[15px] text-muted">It may have moved, or the product is no longer listed.</p>
        <div className="mt-8 flex gap-3">
          <Link href="/products" className="btn-brand">
            Explore products
          </Link>
          <Link href="/" className="btn-outline">
            Go home
          </Link>
        </div>
      </div>
    </main>
  );
}
