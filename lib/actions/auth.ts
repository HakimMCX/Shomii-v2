"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import type { ActionResult } from "@/types";

const loginSchema = z.object({
  email: z.email({ error: "Enter a valid email address." }).trim().max(254),
  password: z.string().min(1, { error: "Enter your password." }).max(200),
});

/** Only allow redirects back into the admin area (no open redirects). */
function safeNext(value: FormDataEntryValue | null): string {
  if (typeof value !== "string") return "/admin";
  if (!value.startsWith("/admin") || value.startsWith("//") || value.includes("\\")) return "/admin";
  if (value.startsWith("/admin/login")) return "/admin";
  return value;
}

export async function signIn(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  if (!isSupabaseConfigured()) {
    return { ok: false, error: "Supabase is not configured. Add the environment variables from .env.example first." };
  }
  const email = typeof formData.get("email") === "string" ? String(formData.get("email")) : "";
  const parsed = loginSchema.safeParse({ email, password: formData.get("password") });
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please check your details.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
      values: { email },
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error || !data.user) {
    // Same message for wrong email or wrong password.
    return { ok: false, error: "Incorrect email or password.", values: { email } };
  }

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
  if (profile?.role !== "admin") {
    await supabase.auth.signOut();
    return { ok: false, error: "This account doesn't have admin access.", values: { email } };
  }

  redirect(safeNext(formData.get("next")));
}

export async function signOut() {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/admin/login");
}
