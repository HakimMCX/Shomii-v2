"use client";

import { useActionState } from "react";
import { LogIn } from "lucide-react";
import { signIn } from "@/lib/actions/auth";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { Alert } from "@/components/ui/Alert";

export function LoginForm({ next }: { next: string }) {
  const [state, action] = useActionState(signIn, null);
  const fe = state && !state.ok ? state.fieldErrors : undefined;
  const values = state && !state.ok ? state.values : undefined;

  return (
    <form action={action} className="space-y-4" noValidate>
      {state && !state.ok && (
        <Alert kind="error" tone="dark">
          {state.error}
        </Alert>
      )}
      <input type="hidden" name="next" value={next} />
      <div>
        <label htmlFor="email" className="a-label">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="username"
          defaultValue={values?.email}
          className="a-input"
          aria-invalid={fe?.email ? true : undefined}
        />
        {fe?.email && <p className="mt-1.5 text-xs text-red-300">{fe.email[0]}</p>}
      </div>
      <div>
        <label htmlFor="password" className="a-label">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="a-input"
          aria-invalid={fe?.password ? true : undefined}
        />
        {fe?.password && <p className="mt-1.5 text-xs text-red-300">{fe.password[0]}</p>}
      </div>
      <SubmitButton className="a-btn-primary h-11 w-full" pendingText="Signing in...">
        <LogIn className="h-4 w-4" aria-hidden /> Sign in
      </SubmitButton>
    </form>
  );
}
