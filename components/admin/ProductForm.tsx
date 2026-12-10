"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Eye, Loader2, Save, Send, Undo2 } from "lucide-react";
import { saveProduct } from "@/lib/actions/products";
import { useToast } from "@/components/admin/Toast";
import { ImageField, ImageListField } from "@/components/admin/ImageFields";
import { SpecEditor, StringListEditor } from "@/components/admin/ListEditors";
import { Field, Section, Toggle } from "@/components/admin/FormBits";
import { StatusBadge } from "@/components/admin/ui";
import { Alert } from "@/components/ui/Alert";
import { slugify } from "@/lib/utils/slug";
import { discountPercent, toDateTimeLocal } from "@/lib/utils/format";
import { toSpecifications, toStringArray } from "@/lib/utils/json";
import type { ProductRow } from "@/types";

type Props = {
  product?: ProductRow | null;
  categories: { id: string; name: string }[];
};

export function ProductForm({ product, categories }: Props) {
  const toast = useToast();
  const [pending, startTransition] = useTransition();
  const [errors, setErrors] = useState<Record<string, string[] | undefined>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [intent, setIntent] = useState<string | null>(null);

  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(product));
  const [price, setPrice] = useState(product?.price?.toString() ?? "");
  const [originalPrice, setOriginalPrice] = useState(product?.original_price?.toString() ?? "");
  const [linkActive, setLinkActive] = useState(product ? product.affiliate_status === "active" : true);

  const isPublished = product?.status === "published";
  const scheduled = isPublished && product?.published_at && new Date(product.published_at) > new Date();
  const discount = discountPercent(price ? Number(price) : null, originalPrice ? Number(originalPrice) : null);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const fd = new FormData(e.currentTarget, submitter);
    setIntent(submitter?.value ?? null);
    startTransition(async () => {
      const res = await saveProduct(fd);
      if (!res) return; // redirected after create
      if (res.ok) {
        setErrors({});
        setFormError(null);
        toast.success(res.message ?? "Saved.");
      } else {
        setErrors(res.fieldErrors ?? {});
        setFormError(res.error);
        toast.error(res.error);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  }

  const err = (k: string) => errors[k];

  return (
    <form onSubmit={onSubmit} noValidate className="pb-24">
      {product && <input type="hidden" name="id" value={product.id} />}

      {formError && (
        <Alert kind="error" tone="dark" className="mb-6">
          {formError}
        </Alert>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <Section title="Basic information">
            <Field label="Product name" htmlFor="name" errors={err("name")} required>
              <input
                id="name"
                name="name"
                value={name}
                maxLength={160}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!slugTouched) setSlug(slugify(e.target.value, 180));
                }}
                className="a-input"
                aria-invalid={err("name") ? true : undefined}
              />
            </Field>
            <Field
              label="URL slug"
              htmlFor="slug"
              errors={err("slug")}
              required
              hint={<>Page address: /products/<span className="text-night-text">{slug || "your-product"}</span></>}
            >
              <input
                id="slug"
                name="slug"
                value={slug}
                maxLength={180}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value.toLowerCase().replace(/\s+/g, "-"));
                }}
                onBlur={() => setSlug((s) => slugify(s, 180))}
                className="a-input font-mono text-[13px]"
                aria-invalid={err("slug") ? true : undefined}
              />
            </Field>
            <Field label="Short description" htmlFor="short_description" errors={err("short_description")} hint="Shown on cards and in search results. Up to 300 characters.">
              <textarea
                id="short_description"
                name="short_description"
                rows={2}
                maxLength={300}
                defaultValue={product?.short_description ?? ""}
                className="a-input resize-y"
              />
            </Field>
            <Field label="Full description" htmlFor="description" errors={err("description")} hint="Plain text. Leave a blank line between paragraphs.">
              <textarea
                id="description"
                name="description"
                rows={8}
                maxLength={10000}
                defaultValue={product?.description ?? ""}
                className="a-input resize-y"
              />
            </Field>
            <Field label="Category" htmlFor="category_id" errors={err("category_id")}>
              <select id="category_id" name="category_id" defaultValue={product?.category_id ?? ""} className="a-input">
                <option value="">Uncategorised</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>
          </Section>

          <Section title="Images" description="The main image appears on cards. Additional images appear in the product gallery.">
            <div className="grid gap-6 sm:grid-cols-[200px_minmax(0,1fr)]">
              <ImageField name="main_image" label="Main image" folder="products" defaultValue={product?.main_image} error={err("main_image")?.[0]} />
              <ImageListField name="images" label="Additional images" folder="products" defaultValue={toStringArray(product?.images)} />
            </div>
          </Section>

          <Section title="Product review" description="Only include information you have checked. Nothing here is generated automatically.">
            <div className="grid gap-6 lg:grid-cols-2">
              <StringListEditor name="pros" label="Pros" placeholder="e.g. Excellent battery life" defaultValue={toStringArray(product?.pros)} error={err("pros")?.[0]} />
              <StringListEditor name="cons" label="Cons" placeholder="e.g. No wireless charging" defaultValue={toStringArray(product?.cons)} error={err("cons")?.[0]} />
            </div>
            <Field label="Why we recommend it" htmlFor="recommendation" errors={err("recommendation")}>
              <textarea
                id="recommendation"
                name="recommendation"
                rows={4}
                maxLength={5000}
                defaultValue={product?.recommendation ?? ""}
                className="a-input resize-y"
              />
            </Field>
            <SpecEditor name="specifications" defaultValue={toSpecifications(product?.specifications)} error={err("specifications")?.[0]} />
          </Section>
        </div>

        <div className="space-y-6">
          <Section title="Publishing">
            <div className="flex items-center justify-between text-sm">
              <span className="text-night-muted">Current status</span>
              <StatusBadge status={product ? (scheduled ? "scheduled" : product.status) : "draft"} />
            </div>
            <Field
              label="Publish date (Malaysia time)"
              htmlFor="published_at"
              errors={err("published_at")}
              hint="Leave empty to publish immediately. A future date schedules the product."
            >
              <input
                id="published_at"
                name="published_at"
                type="datetime-local"
                defaultValue={toDateTimeLocal(product?.published_at)}
                className="a-input"
              />
            </Field>
            <Toggle name="is_featured" label="Featured product" description="Show in Editor's picks on the homepage." defaultChecked={product?.is_featured ?? false} />
          </Section>

          <Section title="Pricing">
            <div className="grid grid-cols-2 gap-4">
              <Field label="Current price" htmlFor="price" errors={err("price")}>
                <input
                  id="price"
                  name="price"
                  inputMode="decimal"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="0.00"
                  className="a-input tabular-nums"
                  aria-invalid={err("price") ? true : undefined}
                />
              </Field>
              <Field label="Original price" htmlFor="original_price" errors={err("original_price")}>
                <input
                  id="original_price"
                  name="original_price"
                  inputMode="decimal"
                  value={originalPrice}
                  onChange={(e) => setOriginalPrice(e.target.value)}
                  placeholder="Optional"
                  className="a-input tabular-nums"
                  aria-invalid={err("original_price") ? true : undefined}
                />
              </Field>
            </div>
            <Field label="Currency" htmlFor="currency" errors={err("currency")}>
              <select id="currency" name="currency" defaultValue={product?.currency ?? "MYR"} className="a-input">
                <option value="MYR">MYR (RM)</option>
                <option value="USD">USD (US$)</option>
                <option value="SGD">SGD (S$)</option>
              </select>
            </Field>
            <p className="text-xs text-night-muted" aria-live="polite">
              {discount ? `Visitors will see a ${discount}% discount badge.` : "No discount badge will be shown."}
            </p>
          </Section>

          <Section title="Affiliate link">
            <Field label="Affiliate URL" htmlFor="affiliate_url" errors={err("affiliate_url")} hint="Visitors are sent here via /go/… so clicks are counted.">
              <input
                id="affiliate_url"
                name="affiliate_url"
                type="url"
                inputMode="url"
                defaultValue={product?.affiliate_url ?? ""}
                placeholder="https://"
                className="a-input"
                aria-invalid={err("affiliate_url") ? true : undefined}
              />
            </Field>
            <Field label="Merchant name" htmlFor="merchant_name" errors={err("merchant_name")}>
              <input id="merchant_name" name="merchant_name" maxLength={80} defaultValue={product?.merchant_name ?? ""} placeholder="e.g. Shopee, Lazada" className="a-input" />
            </Field>
            <input type="hidden" name="affiliate_status" value={linkActive ? "active" : "inactive"} />
            <Toggle
              name="_affiliate_active"
              label="Link active"
              description="When off, the View Deal button is hidden."
              checked={linkActive}
              onChange={setLinkActive}
            />
            {product && (
              <p className="text-xs text-night-muted">
                Recorded clicks: <span className="font-medium text-night-text tabular-nums">{product.click_count}</span>
              </p>
            )}
          </Section>
        </div>
      </div>

      {/* Sticky action bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-night-line bg-night/90 px-4 py-3 backdrop-blur-md lg:left-64">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-end gap-2">
          {product && (
            <Link href={`/admin/products/${product.id}/preview`} className="a-btn-ghost mr-auto" target="_blank">
              <Eye className="h-4 w-4" aria-hidden /> Preview
              <span className="sr-only">(opens in a new tab)</span>
            </Link>
          )}
          <button type="submit" name="intent" value="draft" className="a-btn-secondary" disabled={pending}>
            {pending && intent === "draft" ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
            ) : isPublished ? (
              <Undo2 className="h-4 w-4" aria-hidden />
            ) : (
              <Save className="h-4 w-4" aria-hidden />
            )}
            {isPublished ? "Unpublish & save as draft" : "Save as draft"}
          </button>
          <button type="submit" name="intent" value="published" className="a-btn-primary" disabled={pending}>
            {pending && intent === "published" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Send className="h-4 w-4" aria-hidden />}
            {isPublished ? "Save changes" : "Publish"}
          </button>
        </div>
      </div>
    </form>
  );
}
