"use client";

import { useActionState } from "react";
import { Send } from "lucide-react";
import { submitContactMessage } from "@/lib/actions/public";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { Alert } from "@/components/ui/Alert";

function FieldError({ id, errors }: { id: string; errors?: string[] }) {
  if (!errors?.length) return null;
  return (
    <p id={id} className="field-error">
      {errors[0]}
    </p>
  );
}

export function ContactForm() {
  const [state, action] = useActionState(submitContactMessage, null);
  const fe = state && !state.ok ? state.fieldErrors : undefined;
  const v = state && !state.ok ? state.values : undefined;

  if (state?.ok) {
    return (
      <Alert kind="success" className="py-5">
        <p className="font-medium">Message received</p>
        <p className="mt-1">{state.message}</p>
      </Alert>
    );
  }

  return (
    <form action={action} className="space-y-5" noValidate>
      {state && !state.ok && <Alert kind="error">{state.error}</Alert>}
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="field-label">
            Name
          </label>
          <input
            id="name"
            name="name"
            defaultValue={v?.name}
            required
            maxLength={100}
            autoComplete="name"
            className="field-input"
            aria-invalid={fe?.name ? true : undefined}
            aria-describedby={fe?.name ? "name-error" : undefined}
          />
          <FieldError id="name-error" errors={fe?.name} />
        </div>
        <div>
          <label htmlFor="email" className="field-label">
            Email
          </label>
          <input
            id="email"
            name="email"
            defaultValue={v?.email}
            type="email"
            required
            maxLength={254}
            autoComplete="email"
            className="field-input"
            aria-invalid={fe?.email ? true : undefined}
            aria-describedby={fe?.email ? "email-error" : undefined}
          />
          <FieldError id="email-error" errors={fe?.email} />
        </div>
      </div>
      <div>
        <label htmlFor="subject" className="field-label">
          Subject
        </label>
        <input
          id="subject"
          name="subject"
          defaultValue={v?.subject}
          required
          maxLength={150}
          className="field-input"
          aria-invalid={fe?.subject ? true : undefined}
          aria-describedby={fe?.subject ? "subject-error" : undefined}
        />
        <FieldError id="subject-error" errors={fe?.subject} />
      </div>
      <div>
        <label htmlFor="message" className="field-label">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          defaultValue={v?.message}
          required
          rows={6}
          minLength={10}
          maxLength={5000}
          className="field-input resize-y"
          aria-invalid={fe?.message ? true : undefined}
          aria-describedby={fe?.message ? "message-error" : undefined}
        />
        <FieldError id="message-error" errors={fe?.message} />
      </div>
      <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <SubmitButton className="btn-primary w-full sm:w-auto" pendingText="Sending...">
        <Send className="h-4 w-4" aria-hidden /> Send message
      </SubmitButton>
    </form>
  );
}
