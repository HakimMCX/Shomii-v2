"use server";

import { z } from "zod";
import { createPublicClient } from "@/lib/supabase/public";
import { isSupabaseConfigured } from "@/lib/env";
import { contactSchema, newsletterSchema } from "@/lib/validations/public";
import type { ActionResult } from "@/types";

const NOT_CONFIGURED = "This form is not connected yet. The site owner needs to finish the Supabase setup.";

/** Hidden "company" field. Real visitors leave it empty; simple bots fill it in. */
function isSpam(formData: FormData) {
  const trap = formData.get("company");
  return typeof trap === "string" && trap.length > 0;
}

function str(formData: FormData, key: string) {
  const v = formData.get(key);
  return typeof v === "string" ? v : "";
}

export async function submitContactMessage(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const values = {
    name: str(formData, "name"),
    email: str(formData, "email"),
    subject: str(formData, "subject"),
    message: str(formData, "message"),
  };
  const parsed = contactSchema.safeParse(values);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please fix the highlighted fields.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
      values,
    };
  }
  // Pretend success for bots without storing anything.
  if (isSpam(formData)) return { ok: true, message: "Thanks, your message has been received." };
  if (!isSupabaseConfigured()) return { ok: false, error: NOT_CONFIGURED, values };

  const { error } = await createPublicClient().from("contact_messages").insert(parsed.data);
  if (error) {
    console.error("[contact] insert failed:", error.message);
    return { ok: false, error: "Sorry, we couldn't save your message. Please try again in a moment.", values };
  }
  return {
    ok: true,
    message: `Thanks, ${parsed.data.name}. Your message has been received and we'll reply to ${parsed.data.email}.`,
  };
}

export async function subscribeToNewsletter(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const parsed = newsletterSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Please enter a valid email address." };
  }
  if (isSpam(formData)) return { ok: true, message: "You're on the list." };
  if (!isSupabaseConfigured()) return { ok: false, error: NOT_CONFIGURED };

  const { error } = await createPublicClient()
    .from("newsletter_subscribers")
    .insert({ email: parsed.data.email.toLowerCase() });

  if (error && error.code !== "23505") {
    console.error("[newsletter] insert failed:", error.message);
    return { ok: false, error: "Sorry, we couldn't add you right now. Please try again later." };
  }
  // Same message for new and existing emails, so the form can't be used to check who is subscribed.
  return { ok: true, message: "You're on the list. We'll only email when there's something worth your time." };
}
