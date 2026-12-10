"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { Container } from "@/components/ui/Container";

export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Container className="py-24 text-center">
      <p className="text-xs font-semibold tracking-[0.16em] text-brand-strong uppercase">Something went wrong</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">We couldn&apos;t load this page</h1>
      <p className="mx-auto mt-3 max-w-md text-[15px] text-muted">
        This is usually temporary. Please try again, or head back to the homepage.
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <button type="button" onClick={reset} className="btn-primary">
          <RotateCcw className="h-4 w-4" aria-hidden /> Try again
        </button>
        <Link href="/" className="btn-outline">
          Go home
        </Link>
      </div>
    </Container>
  );
}
