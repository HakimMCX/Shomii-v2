"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getAdminClient, NOT_ADMIN } from "@/lib/auth";
import { settingsSchema } from "@/lib/validations/admin";
import { describeDbError, formString, isUuid, revalidateSite } from "@/lib/actions/helpers";
import { STORAGE_BUCKET } from "@/lib/env";
import { storagePathFromUrl } from "@/lib/utils/storage";
import type { ActionResult } from "@/types";

export async function saveSettings(formData: FormData): Promise<ActionResult> {
  const supabase = await getAdminClient();
  if (!supabase) return NOT_ADMIN;

  const parsed = settingsSchema.safeParse({
    site_name: formString(formData, "site_name"),
    tagline: formString(formData, "tagline"),
    logo_url: formString(formData, "logo_url"),
    contact_email: formString(formData, "contact_email"),
  });
  if (!parsed.success) {
    return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  const { error } = await supabase.from("site_settings").upsert({ id: 1, ...parsed.data });
  if (error) return { ok: false, error: describeDbError(error, "settings") };
  revalidateSite();
  return { ok: true, message: "Settings saved." };
}

const MEDIA_FOLDERS = ["products", "categories", "collections", "site"] as const;
/** Files newer than this are skipped, in case a form using them hasn't been saved yet. */
const GRACE_MS = 60 * 60 * 1000;

export type UnusedImage = { path: string; size: number | null; created_at: string | null; url: string };

/** Lists files in the media bucket that no product, category, collection or setting references. */
export async function findUnusedImages(): Promise<ActionResult<UnusedImage[]>> {
  const supabase = await getAdminClient();
  if (!supabase) return NOT_ADMIN;

  const [products, categories, collections, settings] = await Promise.all([
    supabase.from("products").select("main_image, images").limit(1000),
    supabase.from("categories").select("image_url").limit(1000),
    supabase.from("collections").select("cover_image").limit(1000),
    supabase.from("site_settings").select("logo_url"),
  ]);
  for (const r of [products, categories, collections, settings]) {
    if (r.error) return { ok: false, error: describeDbError(r.error, "image references") };
  }

  const used = new Set<string>();
  const add = (url: unknown) => {
    const p = typeof url === "string" ? storagePathFromUrl(url) : null;
    if (p) used.add(p);
  };
  products.data?.forEach((p) => {
    add(p.main_image);
    if (Array.isArray(p.images)) p.images.forEach(add);
  });
  categories.data?.forEach((c) => add(c.image_url));
  collections.data?.forEach((c) => add(c.cover_image));
  settings.data?.forEach((s) => add(s.logo_url));

  const unused: UnusedImage[] = [];
  const cutoff = Date.now() - GRACE_MS;
  for (const folder of MEDIA_FOLDERS) {
    for (let offset = 0; ; offset += 1000) {
      const { data, error } = await supabase.storage.from(STORAGE_BUCKET).list(folder, { limit: 1000, offset });
      if (error) return { ok: false, error: `Couldn't list storage folder "${folder}": ${error.message}` };
      for (const obj of data ?? []) {
        if (!obj.id) continue; // sub-folder placeholder
        const path = `${folder}/${obj.name}`;
        const created = obj.created_at ? Date.parse(obj.created_at) : 0;
        if (used.has(path) || created > cutoff) continue;
        const { data: pub } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path);
        const size = (obj.metadata as { size?: number } | null)?.size ?? null;
        unused.push({ path, size, created_at: obj.created_at ?? null, url: pub.publicUrl });
      }
      if (!data || data.length < 1000) break;
    }
  }
  return { ok: true, data: unused };
}

export async function deleteUnusedImages(formData: FormData): Promise<ActionResult> {
  const supabase = await getAdminClient();
  if (!supabase) return NOT_ADMIN;

  // Re-check on the server rather than trusting the list sent by the browser.
  const check = await findUnusedImages();
  if (!check.ok) return check;
  const unused = new Set((check.data ?? []).map((u) => u.path));
  const requested = formData.getAll("path").filter((p): p is string => typeof p === "string");
  const toDelete = requested.filter((p) => unused.has(p));
  if (toDelete.length === 0) return { ok: false, error: "No unused images to delete." };

  const { error } = await supabase.storage.from(STORAGE_BUCKET).remove(toDelete);
  if (error) return { ok: false, error: `Couldn't delete images: ${error.message}` };
  revalidatePath("/admin/settings");
  return { ok: true, message: `Deleted ${toDelete.length} unused ${toDelete.length === 1 ? "image" : "images"}.` };
}

export async function setMessageStatus(formData: FormData): Promise<ActionResult> {
  const supabase = await getAdminClient();
  if (!supabase) return NOT_ADMIN;
  const id = formString(formData, "id");
  const status = formString(formData, "status");
  if (!isUuid(id) || !["new", "read", "archived"].includes(status)) return { ok: false, error: "Invalid request." };
  const { error } = await supabase
    .from("contact_messages")
    .update({ status: status as "new" | "read" | "archived" })
    .eq("id", id);
  if (error) return { ok: false, error: describeDbError(error, "message") };
  revalidatePath("/admin", "layout");
  return { ok: true, message: status === "archived" ? "Message archived." : `Marked as ${status}.` };
}

export async function deleteMessage(formData: FormData): Promise<ActionResult> {
  const supabase = await getAdminClient();
  if (!supabase) return NOT_ADMIN;
  const id = formString(formData, "id");
  if (!isUuid(id)) return { ok: false, error: "Invalid request." };
  const { error } = await supabase.from("contact_messages").delete().eq("id", id);
  if (error) return { ok: false, error: describeDbError(error, "message") };
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Message deleted." };
}

export async function deleteSubscriber(formData: FormData): Promise<ActionResult> {
  const supabase = await getAdminClient();
  if (!supabase) return NOT_ADMIN;
  const id = formString(formData, "id");
  if (!isUuid(id)) return { ok: false, error: "Invalid request." };
  const { error } = await supabase.from("newsletter_subscribers").delete().eq("id", id);
  if (error) return { ok: false, error: describeDbError(error, "subscriber") };
  revalidatePath("/admin/subscribers");
  return { ok: true, message: "Subscriber removed." };
}
