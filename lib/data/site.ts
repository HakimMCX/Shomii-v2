import "server-only";
import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/public";
import { isSupabaseConfigured } from "@/lib/env";
import type { CategoryRow, SiteSettings } from "@/types";

export const DEFAULT_SETTINGS: SiteSettings = {
  id: 1,
  site_name: "Shomii",
  tagline: "Only Quality, Always Worth It.",
  logo_url: null,
  contact_email: null,
  updated_at: new Date(0).toISOString(),
};

/** Site settings with safe defaults. A read failure falls back to defaults but is logged. */
export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  if (!isSupabaseConfigured()) return DEFAULT_SETTINGS;
  const { data, error } = await createPublicClient().from("site_settings").select("*").eq("id", 1).maybeSingle();
  if (error) {
    console.error("[data] site settings:", error.message);
    return DEFAULT_SETTINGS;
  }
  return data ?? DEFAULT_SETTINGS;
});

export const getCategories = cache(async (): Promise<CategoryRow[]> => {
  if (!isSupabaseConfigured()) return [];
  const { data, error } = await createPublicClient().from("categories").select("*").order("name");
  if (error) {
    console.error("[data] categories:", error.message);
    throw new Error("Could not load categories.");
  }
  return data ?? [];
});
