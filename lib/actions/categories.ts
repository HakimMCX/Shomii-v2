"use server";

import { z } from "zod";
import { getAdminClient, NOT_ADMIN } from "@/lib/auth";
import { categorySchema } from "@/lib/validations/admin";
import { describeDbError, formString, isUuid, revalidateSite } from "@/lib/actions/helpers";
import type { ActionResult } from "@/types";

export async function saveCategory(formData: FormData): Promise<ActionResult> {
  const supabase = await getAdminClient();
  if (!supabase) return NOT_ADMIN;

  const id = formString(formData, "id");
  if (id && !isUuid(id)) return { ok: false, error: "Invalid category id." };

  const parsed = categorySchema.safeParse({
    name: formString(formData, "name"),
    slug: formString(formData, "slug"),
    description: formString(formData, "description"),
    image_url: formString(formData, "image_url"),
  });
  if (!parsed.success) {
    return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  let clashQuery = supabase.from("categories").select("id").eq("slug", parsed.data.slug);
  if (id) clashQuery = clashQuery.neq("id", id);
  const { data: clash } = await clashQuery.maybeSingle();
  if (clash) {
    return { ok: false, error: "That slug is already used.", fieldErrors: { slug: ["Another category already uses this slug."] } };
  }

  const { error } = id
    ? await supabase.from("categories").update(parsed.data).eq("id", id)
    : await supabase.from("categories").insert(parsed.data);
  if (error) return { ok: false, error: describeDbError(error, "category") };

  revalidateSite();
  return { ok: true, message: id ? "Category updated." : "Category created." };
}

/**
 * Deletes a category. If products still use it, the admin must choose where
 * they go first (another category, or "none" for uncategorised).
 */
export async function deleteCategory(formData: FormData): Promise<ActionResult> {
  const supabase = await getAdminClient();
  if (!supabase) return NOT_ADMIN;

  const id = formString(formData, "id");
  const reassign = formString(formData, "reassign_to");
  if (!isUuid(id)) return { ok: false, error: "Invalid category id." };

  const { count, error: countError } = await supabase
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("category_id", id);
  if (countError) return { ok: false, error: describeDbError(countError, "category") };

  if (count && count > 0) {
    if (!reassign) {
      return {
        ok: false,
        error: `${count} ${count === 1 ? "product uses" : "products use"} this category. Choose where to move ${count === 1 ? "it" : "them"} first.`,
      };
    }
    if (reassign !== "none" && (!isUuid(reassign) || reassign === id)) {
      return { ok: false, error: "Choose a different category to move products into." };
    }
    const { error: moveError } = await supabase
      .from("products")
      .update({ category_id: reassign === "none" ? null : reassign })
      .eq("category_id", id);
    if (moveError) return { ok: false, error: describeDbError(moveError, "category") };
  }

  const { error, count: deleted } = await supabase.from("categories").delete({ count: "exact" }).eq("id", id);
  if (error) return { ok: false, error: describeDbError(error, "category") };
  if (!deleted) return { ok: false, error: "Category not found. It may already have been deleted." };

  revalidateSite();
  return {
    ok: true,
    message: count ? `Category deleted and ${count} ${count === 1 ? "product" : "products"} moved.` : "Category deleted.",
  };
}
