import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";

export type AdminSession =
  | { state: "unconfigured" }
  | { state: "anonymous" }
  | { state: "forbidden"; email: string | null }
  | { state: "admin"; userId: string; email: string | null; fullName: string | null };

/**
 * Server-side admin check. Uses getUser(), which validates the JWT with
 * Supabase Auth, then reads the role from public.profiles (RLS: own row).
 */
export const getAdminSession = cache(async (): Promise<AdminSession> => {
  if (!isSupabaseConfigured()) return { state: "unconfigured" };
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { state: "anonymous" };

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("role, full_name")
    .eq("id", user.id)
    .maybeSingle();
  if (error) console.error("[auth] profile lookup failed:", error.message);

  if (profile?.role !== "admin") return { state: "forbidden", email: user.email ?? null };
  return { state: "admin", userId: user.id, email: user.email ?? null, fullName: profile.full_name };
});

/** For admin pages: redirects anyone who is not a signed-in admin. */
export async function requireAdminPage() {
  const session = await getAdminSession();
  if (session.state !== "admin") redirect("/admin/login");
  return session;
}

/**
 * For server actions: returns an authenticated Supabase client for an admin,
 * or null. Callers must return an error when this is null.
 * RLS enforces the same rule in the database as a second layer.
 */
export async function getAdminClient() {
  const session = await getAdminSession();
  if (session.state !== "admin") return null;
  return createClient();
}

export const NOT_ADMIN = { ok: false as const, error: "Your session has expired or you don't have admin access. Please sign in again." };
