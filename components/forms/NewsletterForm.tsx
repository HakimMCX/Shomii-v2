"use client";

import { useActionState } from "react";
import { ArrowRight } from "lucide-react";
import { subscribeToNewsletter } from "@/lib/actions/public";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { Alert } from "@/components/ui/Alert";

export function NewsletterForm() {
  const [state, action] = useActionState(subscribeToNewsletter, null);

  if (state?.ok) {
    return <Alert kind="success">{state.message}</Alert>;
  }

  return (
    <form action={action} className="w-full" noValidate>
      <div className="flex flex-col gap-2 rounded-full sm:flex-row sm:border sm:border-line sm:bg-field sm:p-1.5 sm:backdrop-blur-xl">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          aria-invalid={state && !state.ok ? true : undefined}
          aria-describedby={state && !state.ok ? "newsletter-error" : undefined}
          className="h-12 min-w-0 flex-1 rounded-full border border-line bg-field px-5 text-sm text-ink outline-none placeholder:text-muted focus:border-brand sm:h-11 sm:border-0 sm:bg-transparent"
        />
        <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
        <SubmitButton className="btn-brand h-12 sm:h-11" pendingText="Joining...">
          Subscribe <ArrowRight className="h-4 w-4" aria-hidden />
        </SubmitButton>
      </div>
      {state && !state.ok && (
        <p id="newsletter-error" className="field-error pl-5" role="alert">
          {state.error}
        </p>
      )}
    </form>
  );
}
