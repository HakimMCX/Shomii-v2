"use client";

import { useEffect } from "react";
import { RotateCcw } from "lucide-react";

export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="a-card mx-auto max-w-lg p-8 text-center">
      <h1 className="text-lg font-semibold">Something went wrong</h1>
      <p className="mt-2 text-sm break-words text-night-muted">{error.message || "An unexpected error occurred."}</p>
      <p className="mt-2 text-xs text-night-muted">
        If this keeps happening, check that all migrations in <code>supabase/migrations</code> have been applied.
      </p>
      <button type="button" onClick={reset} className="a-btn-primary mt-6">
        <RotateCcw className="h-4 w-4" aria-hidden /> Try again
      </button>
    </div>
  );
}
