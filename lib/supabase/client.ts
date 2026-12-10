"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/types/database";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "@/lib/env";

/**
 * Browser client. Used by the admin image uploader so files go straight to
 * Supabase Storage (avoiding server body-size limits). Storage RLS policies
 * only allow uploads from admin sessions.
 */
export function createClient() {
  return createBrowserClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY);
}
