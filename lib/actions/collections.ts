"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getAdminClient, NOT_ADMIN } from "@/lib/auth";
import { collectionSchema } from "@/lib/validations/admin";
import { describeDbError, formJsonArray, formString, isUuid, revalidateSite } from "@/lib/actions/helpers";
import type { ActionResult } from "@/types";

export async function saveCollection(formData: FormData): Promise<ActionResult> {
  const supabase = await getAdminClient();
  if (!supabase) return NOT_ADMIN;

  const id = formString(formData, "id");
  if (id && !isUuid(id)) return { ok: false, error: "Invalid collection id." };

  const productIds = [...new Set(formJsonArray(formData, "product_ids").filter((v): v is string => typeof v === "string"))];
  const parsed = collectionSchema.safeParse({
    title: formString(formData, "title"),
    slug: formString(formData, "slug"),
    description: formString(formData, "description"),
    cover_image: formString(formData, "cover_image"),
    status: formString(formData, "intent") === "published" ? "published" : "draft",
    is_featured: formData.get("is_featured") === "on",
    product_ids: productIds,
  });
  if (!parsed.success) {
    return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }
  const { product_ids, ...row } = parsed.data;

  let clashQuery = supabase.from("collections").select("id").eq("slug", row.slug);
  if (id) clashQuery = clashQuery.neq("id", id);
  const { data: clash } = await clashQuery.maybeSingle();
  if (clash) {
    return { ok: false, error: "That slug is already used.", fieldErrors: { slug: ["Another collection already uses this slug."] } };
  }

  let collectionId = id;
  if (id) {
    const { error } = await supabase.from("collections").update(row).eq("id", id);
    if (error) return { ok: false, error: describeDbError(error, "collection") };
  } else {
    const { data, error } = await supabase.from("collections").insert(row).select("id").single();
    if (error) return { ok: false, error: describeDbError(error, "collection") };
    collectionId = data.id;
  }

  // Replaces the product list and order atomically.
  const { error: itemsError } = await supabase.rpc("set_collection_products", {
    p_collection_id: collectionId,
    p_product_ids: product_ids,
  });
  if (itemsError) {
    return {
      ok: false,
      error: `Collection details were saved, but the product list wasn't. ${describeDbError(itemsError, "collection")}`,
    };
  }

  revalidateSite();
  if (!id) redirect(`/admin/collections/${collectionId}/edit?created=1`);
  return { ok: true, message: row.status === "published" ? "Collection saved and published." : "Collection saved as draft." };
}

export async function deleteCollection(formData: FormData): Promise<ActionResult> {
  const supabase = await getAdminClient();
  if (!supabase) return NOT_ADMIN;
  const id = formString(formData, "id");
  if (!isUuid(id)) return { ok: false, error: "Invalid collection id." };

  const { error, count } = await supabase.from("collections").delete({ count: "exact" }).eq("id", id);
  if (error) return { ok: false, error: describeDbError(error, "collection") };
  if (!count) return { ok: false, error: "Collection not found." };
  revalidateSite();
  if (formString(formData, "redirect") === "list") redirect("/admin/collections?deleted=1");
  return { ok: true, message: "Collection deleted. The products themselves were not affected." };
}

export async function setCollectionStatus(formData: FormData): Promise<ActionResult> {
  const supabase = await getAdminClient();
  if (!supabase) return NOT_ADMIN;
  const id = formString(formData, "id");
  const status = formString(formData, "status");
  if (!isUuid(id) || (status !== "draft" && status !== "published")) return { ok: false, error: "Invalid request." };

  const { error } = await supabase.from("collections").update({ status }).eq("id", id);
  if (error) return { ok: false, error: describeDbError(error, "collection") };
  revalidateSite();
  return { ok: true, message: status === "published" ? "Collection published." : "Collection unpublished." };
}
