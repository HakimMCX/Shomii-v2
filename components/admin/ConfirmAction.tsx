"use client";

import { useRef, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { useToast } from "@/components/admin/Toast";
import { cn } from "@/lib/utils/cn";
import type { ActionResult } from "@/types";

type Props = {
  action: (formData: FormData) => Promise<ActionResult>;
  fields: Record<string, string>;
  title: string;
  description?: React.ReactNode;
  confirmLabel?: string;
  tone?: "danger" | "default";
  /** Extra form inputs rendered inside the dialog (e.g. a reassignment select). */
  children?: React.ReactNode;
  trigger: React.ReactNode;
  triggerClassName?: string;
  triggerLabel?: string;
  /** Skip the dialog and run immediately (for safe, reversible actions). */
  skipConfirm?: boolean;
};

/** A button that confirms in a modal, runs a server action and reports the result as a toast. */
export function ConfirmAction({
  action,
  fields,
  title,
  description,
  confirmLabel = "Confirm",
  tone = "default",
  children,
  trigger,
  triggerClassName,
  triggerLabel,
  skipConfirm = false,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, startTransition] = useTransition();
  const toast = useToast();

  function run(form: HTMLFormElement) {
    const fd = new FormData(form);
    startTransition(async () => {
      try {
        const res = await action(fd);
        // An action that redirects resolves without a result; navigation is already under way.
        if (!res) return;
        if (res.ok) {
          if (res.message) toast.success(res.message);
          dialogRef.current?.close();
        } else {
          toast.error(res.error);
        }
      } catch (err) {
        // Redirects thrown by server actions are handled by Next.js; anything else is a real error.
        if (err && typeof err === "object" && "digest" in err && String(err.digest).startsWith("NEXT_REDIRECT")) throw err;
        console.error(err);
        toast.error("Something went wrong. Please try again.");
      }
    });
  }

  const hidden = Object.entries(fields).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />);

  if (skipConfirm) {
    return (
      <form
        ref={formRef}
        onSubmit={(e) => {
          e.preventDefault();
          run(e.currentTarget);
        }}
      >
        {hidden}
        <button type="submit" className={triggerClassName} disabled={pending} aria-label={triggerLabel} title={triggerLabel}>
          {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : trigger}
        </button>
      </form>
    );
  }

  return (
    <>
      <button
        type="button"
        className={triggerClassName}
        onClick={() => dialogRef.current?.showModal()}
        aria-label={triggerLabel}
        title={triggerLabel}
        aria-haspopup="dialog"
      >
        {trigger}
      </button>
      <dialog
        ref={dialogRef}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-night-line bg-night-panel p-0 text-night-text shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm"
        onClick={(e) => {
          if (e.target === e.currentTarget && !pending) e.currentTarget.close();
        }}
      >
        <form
          ref={formRef}
          className="p-6"
          onSubmit={(e) => {
            e.preventDefault();
            run(e.currentTarget);
          }}
        >
          {hidden}
          <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
          {description && <div className="mt-2 text-sm leading-relaxed text-night-muted">{description}</div>}
          {children && <div className="mt-4">{children}</div>}
          <div className="mt-6 flex justify-end gap-2">
            <button
              type="button"
              className="a-btn-ghost"
              onClick={() => dialogRef.current?.close()}
              disabled={pending}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={cn(tone === "danger" ? "a-btn bg-red-500 text-white hover:bg-red-600" : "a-btn-primary")}
              disabled={pending}
              autoFocus
            >
              {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
              {confirmLabel}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
