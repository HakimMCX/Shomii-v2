import { isSupabaseConfigured } from "@/lib/env";

/** Visible banner when Supabase env vars are missing, so empty pages are not mistaken for "no products". */
export function SetupNotice() {
  if (isSupabaseConfigured()) return null;
  return (
    <div className="border-b border-amber-400/30 bg-amber-400/10 px-5 py-2.5 text-center text-xs text-amber-200 sm:text-sm light:text-amber-900">
      Supabase is not configured. Set <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
      <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in <code className="font-mono">.env.local</code>{" "}
      (see README) to load real products.
    </div>
  );
}
