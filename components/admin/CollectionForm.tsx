"use client";

import { useMemo, useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Loader2, Plus, Save, Search, Send, Undo2, X } from "lucide-react";
import { saveCollection } from "@/lib/actions/collections";
import { useToast } from "@/components/admin/Toast";
import { ImageField } from "@/components/admin/ImageFields";
import { Field, Section, Toggle } from "@/components/admin/FormBits";
import { StatusBadge } from "@/components/admin/ui";
import { AppImage } from "@/components/ui/AppImage";
import { Alert } from "@/components/ui/Alert";
import { slugify } from "@/lib/utils/slug";
import { formatPrice } from "@/lib/utils/format";
import type { CollectionRow } from "@/types";

type ProductOption = {
  id: string;
  name: string;
  main_image: string | null;
  status: "draft" | "published";
  price: number | null;
  currency: string;
};

export function CollectionForm({
  collection,
  products,
}: {
  collection?: (CollectionRow & { productIds: string[] }) | null;
  products: ProductOption[];
}) {
  const toast = useToast();
  const [pending, startTransition] = useTransition();
  const [intent, setIntent] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string[] | undefined>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [title, setTitle] = useState(collection?.title ?? "");
  const [slug, setSlug] = useState(collection?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(collection));
  const [selected, setSelected] = useState<string[]>(collection?.productIds ?? []);
  const [query, setQuery] = useState("");

  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);
  const available = useMemo(() => {
    const q = query.trim().toLowerCase();
    const chosen = new Set(selected);
    return products.filter((p) => !chosen.has(p.id) && (!q || p.name.toLowerCase().includes(q))).slice(0, 50);
  }, [products, selected, query]);

  const isPublished = collection?.status === "published";

  const move = (i: number, dir: -1 | 1) =>
    setSelected((s) => {
      const j = i + dir;
      if (j < 0 || j >= s.length) return s;
      const next = [...s];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const fd = new FormData(e.currentTarget, submitter);
    setIntent(submitter?.value ?? null);
    startTransition(async () => {
      const res = await saveCollection(fd);
      if (!res) return;
      if (res.ok) {
        setErrors({});
        setFormError(null);
        toast.success(res.message ?? "Saved.");
      } else {
        setErrors(res.fieldErrors ?? {});
        setFormError(res.error);
        toast.error(res.error);
      }
    });
  }

  return (
    <form onSubmit={onSubmit} noValidate className="pb-24">
      {collection && <input type="hidden" name="id" value={collection.id} />}
      <input type="hidden" name="product_ids" value={JSON.stringify(selected)} />

      {formError && (
        <Alert kind="error" tone="dark" className="mb-6">
          {formError}
        </Alert>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <Section title="Details">
            <Field label="Title" htmlFor="title" errors={errors.title} required>
              <input
                id="title"
                name="title"
                value={title}
                maxLength={120}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (!slugTouched) setSlug(slugify(e.target.value, 140));
                }}
                placeholder="e.g. Best Gadgets Under RM100"
                className="a-input"
              />
            </Field>
            <Field label="URL slug" htmlFor="slug" errors={errors.slug} required hint={`/collections/${slug || "your-collection"}`}>
              <input
                id="slug"
                name="slug"
                value={slug}
                maxLength={140}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value.toLowerCase().replace(/\s+/g, "-"));
                }}
                onBlur={() => setSlug((s) => slugify(s, 140))}
                className="a-input font-mono text-[13px]"
              />
            </Field>
            <Field label="Description" htmlFor="description" errors={errors.description}>
              <textarea id="description" name="description" rows={4} maxLength={2000} defaultValue={collection?.description ?? ""} className="a-input resize-y" />
            </Field>
          </Section>

          <Section title={`Products in this collection (${selected.length})`} description="Visitors see products in this order. Drafts are hidden from the public until published.">
            {errors.product_ids && <p className="text-xs text-red-300">{errors.product_ids[0]}</p>}
            {selected.length === 0 ? (
              <p className="rounded-xl border border-dashed border-night-line p-6 text-center text-sm text-night-muted">
                No products yet. Add some from the list below.
              </p>
            ) : (
              <ol className="space-y-2">
                {selected.map((id, i) => {
                  const p = byId.get(id);
                  if (!p) return null;
                  return (
                    <li key={id} className="flex items-center gap-3 rounded-xl border border-night-line bg-night-raised px-3 py-2">
                      <span className="w-5 text-xs text-night-muted tabular-nums">{i + 1}</span>
                      <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-night">
                        <AppImage src={p.main_image} alt="" fill sizes="40px" className="object-contain p-1" fallbackClassName="bg-night text-night-muted" />
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm">{p.name}</span>
                      {p.status === "draft" && <StatusBadge status="draft" />}
                      <button type="button" className="a-btn-ghost p-1.5" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${p.name} up`}>
                        <ArrowUp className="h-4 w-4" aria-hidden />
                      </button>
                      <button type="button" className="a-btn-ghost p-1.5" onClick={() => move(i, 1)} disabled={i === selected.length - 1} aria-label={`Move ${p.name} down`}>
                        <ArrowDown className="h-4 w-4" aria-hidden />
                      </button>
                      <button
                        type="button"
                        className="a-btn-ghost p-1.5 hover:text-red-300"
                        onClick={() => setSelected((s) => s.filter((x) => x !== id))}
                        aria-label={`Remove ${p.name} from collection`}
                      >
                        <X className="h-4 w-4" aria-hidden />
                      </button>
                    </li>
                  );
                })}
              </ol>
            )}

            <div className="border-t border-night-line pt-5">
              <label htmlFor="product-search" className="a-label">
                Add products
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-night-muted" aria-hidden />
                <input
                  id="product-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
                  placeholder="Search products by name"
                  className="a-input pl-10"
                />
              </div>
              <ul className="mt-3 max-h-80 space-y-1 overflow-y-auto pr-1">
                {available.length === 0 && (
                  <li className="py-4 text-center text-sm text-night-muted">
                    {products.length === 0 ? "Create some products first." : "No more products match."}
                  </li>
                )}
                {available.map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => setSelected((s) => [...s, p.id])}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left hover:bg-night-raised"
                    >
                      <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-night-raised">
                        <AppImage src={p.main_image} alt="" fill sizes="36px" className="object-contain p-1" fallbackClassName="bg-night-raised text-night-muted" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm">{p.name}</span>
                        <span className="block text-xs text-night-muted">
                          {formatPrice(p.price, p.currency) ?? "No price"} · {p.status}
                        </span>
                      </span>
                      <Plus className="h-4 w-4 text-brand" aria-hidden />
                      <span className="sr-only">Add to collection</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </Section>
        </div>

        <div className="space-y-6">
          <Section title="Publishing">
            <div className="flex items-center justify-between text-sm">
              <span className="text-night-muted">Current status</span>
              <StatusBadge status={collection?.status ?? "draft"} />
            </div>
            <Toggle name="is_featured" label="Featured collection" description="Prioritised on the homepage and collections page." defaultChecked={collection?.is_featured ?? false} />
          </Section>
          <Section title="Cover image">
            <ImageField name="cover_image" label="Cover" folder="collections" defaultValue={collection?.cover_image} aspect="aspect-[16/10]" error={errors.cover_image?.[0]} />
          </Section>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-night-line bg-night/90 px-4 py-3 backdrop-blur-md lg:left-64">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-end gap-2">
          <button type="submit" name="intent" value="draft" className="a-btn-secondary" disabled={pending}>
            {pending && intent === "draft" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : isPublished ? <Undo2 className="h-4 w-4" aria-hidden /> : <Save className="h-4 w-4" aria-hidden />}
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
