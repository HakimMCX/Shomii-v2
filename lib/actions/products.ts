"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getAdminClient, NOT_ADMIN } from "@/lib/auth";
import { productSchema } from "@/lib/validations/admin";
import { fromDateTimeLocal } from "@/lib/utils/format";
import { describeDbError, formJsonArray, formString, isUuid, revalidateSite } from "@/lib/actions/helpers";
import type { ActionResult } from "@/types";

function readProductForm(formData: FormData) {
  const intent = formString(formData, "intent");
  return {
    name: formString(formData, "name"),
    slug: formString(formData, "slug"),
    short_description: formString(formData, "short_description"),
    description: formString(formData, "description"),
    category_id: formString(formData, "category_id"),
    price: formString(formData, "price"),
    original_price: formString(formData, "original_price"),
    currency: formString(formData, "currency") || "MYR",
    main_image: formString(formData, "main_image"),
    images: formJsonArray(formData, "images"),
    merchant_name: formString(formData, "merchant_name"),
    affiliate_url: formString(formData, "affiliate_url"),
    affiliate_status: formString(formData, "affiliate_status") === "active" ? "active" : "inactive",
    pros: formJsonArray(formData, "pros").filter((v) => typeof v === "string" && v.trim()),
    cons: formJsonArray(formData, "cons").filter((v) => typeof v === "string" && v.trim()),
    specifications: formJsonArray(formData, "specifications").filter(
      (s) =>
        s && typeof s === "object" && String((s as { label?: unknown }).label ?? "").trim() !== "",
    ),
    recommendation: formString(formData, "recommendation"),
    is_featured: formData.get("is_featured") === "on",
    status: intent === "published" ? "published" : "draft",
    published_at: fromDateTimeLocal(formString(formData, "published_at")),
  };
}

export async function saveProduct(formData: FormData): Promise<ActionResult<{ id: string }>> {
  const supabase = await getAdminClient();
  if (!supabase) return NOT_ADMIN;

  const id = formString(formData, "id");
  if (id && !isUuid(id)) return { ok: false, error: "Invalid product id." };

  const parsed = productSchema.safeParse(readProductForm(formData));
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please fix the highlighted fields.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }
  const input = parsed.data;

  // Publishing without a date means "now". A future date schedules it.
  const published_at =
    input.status === "published" ? (input.published_at ?? new Date().toISOString()) : input.published_at;

  // Friendly duplicate-slug check (the unique index is the real guarantee).
  let slugQuery = supabase.from("products").select("id").eq("slug", input.slug);
  if (id) slugQuery = slugQuery.neq("id", id);
  const { data: clash } = await slugQuery.maybeSingle();
  if (clash) {
    return { ok: false, error: "That slug is already used.", fieldErrors: { slug: ["Another product already uses this slug."] } };
  }

  const row = { ...input, published_at };

  if (id) {
    const { error } = await supabase.from("products").update(row).eq("id", id);
    if (error) return { ok: false, error: describeDbError(error, "product") };
    revalidateSite();
    return {
      ok: true,
      message: input.status === "published" ? "Product saved and published." : "Product saved as draft.",
      data: { id },
    };
  }

  const { data, error } = await supabase.from("products").insert(row).select("id").single();
  if (error) return { ok: false, error: describeDbError(error, "product") };
  revalidateSite();
  redirect(`/admin/products/${data.id}/edit?created=1`);
}

export async function deleteProduct(formData: FormData): Promise<ActionResult> {
  const supabase = await getAdminClient();
  if (!supabase) return NOT_ADMIN;
  const id = formString(formData, "id");
  if (!isUuid(id)) return { ok: false, error: "Invalid product id." };

  const { error, count } = await supabase.from("products").delete({ count: "exact" }).eq("id", id);
  if (error) return { ok: false, error: describeDbError(error, "product") };
  if (!count) return { ok: false, error: "Product not found. It may already have been deleted." };
  revalidateSite();
  if (formString(formData, "redirect") === "list") redirect("/admin/products?deleted=1");
  return { ok: true, message: "Product deleted. Unused images can be removed in Settings > Storage." };
}

export async function setProductStatus(formData: FormData): Promise<ActionResult> {
  const supabase = await getAdminClient();
  if (!supabase) return NOT_ADMIN;
  const id = formString(formData, "id");
  const status = formString(formData, "status");
  if (!isUuid(id) || (status !== "draft" && status !== "published")) return { ok: false, error: "Invalid request." };

  const { data: current, error: readError } = await supabase
    .from("products")
    .select("price, published_at")
    .eq("id", id)
    .maybeSingle();
  if (readError) return { ok: false, error: describeDbError(readError, "product") };
  if (!current) return { ok: false, error: "Product not found." };
  if (status === "published" && current.price === null) {
    return { ok: false, error: "Add a price before publishing this product." };
  }

  const { error } = await supabase
    .from("products")
    .update({
      status,
      published_at: status === "published" ? (current.published_at ?? new Date().toISOString()) : current.published_at,
    })
    .eq("id", id);
  if (error) return { ok: false, error: describeDbError(error, "product") };
  revalidateSite();
  return { ok: true, message: status === "published" ? "Product published." : "Product moved to drafts." };
}

export async function duplicateProduct(formData: FormData): Promise<ActionResult> {
  const supabase = await getAdminClient();
  if (!supabase) return NOT_ADMIN;
  const id = formString(formData, "id");
  if (!isUuid(id)) return { ok: false, error: "Invalid product id." };

  const { data: source, error } = await supabase.from("products").select("*").eq("id", id).maybeSingle();
  if (error) return { ok: false, error: describeDbError(error, "product") };
  if (!source) return { ok: false, error: "Product not found." };

  const base = `${source.slug}-copy`.slice(0, 170);
  const { data: taken } = await supabase.from("products").select("slug").like("slug", `${base}%`);
  const used = new Set((taken ?? []).map((t) => t.slug));
  let slug = base;
  for (let n = 2; used.has(slug); n++) slug = `${base}-${n}`;

  // Copies start as unfeatured drafts with no clicks, so the original's stats stay accurate.
  const { data: copy, error: insertError } = await supabase
    .from("products")
    .insert({
      name: `${source.name} (copy)`.slice(0, 160),
      slug,
      short_description: source.short_description,
      description: source.description,
      price: source.price,
      original_price: source.original_price,
      currency: source.currency,
      category_id: source.category_id,
      main_image: source.main_image,
      images: source.images,
      merchant_name: source.merchant_name,
      affiliate_url: source.affiliate_url,
      affiliate_status: source.affiliate_status,
      pros: source.pros,
      cons: source.cons,
      specifications: source.specifications,
      recommendation: source.recommendation,
      status: "draft",
      is_featured: false,
      published_at: null,
    })
    .select("id")
    .single();
  if (insertError) return { ok: false, error: describeDbError(insertError, "product") };
  revalidateSite();
  redirect(`/admin/products/${copy.id}/edit?duplicated=1`);
}
