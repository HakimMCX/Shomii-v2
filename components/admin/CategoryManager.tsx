"use client";

import { useState, useTransition } from "react";
import { FolderTree, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { saveCategory, deleteCategory } from "@/lib/actions/categories";
import { useToast } from "@/components/admin/Toast";
import { ConfirmAction } from "@/components/admin/ConfirmAction";
import { ImageField } from "@/components/admin/ImageFields";
import { Field } from "@/components/admin/FormBits";
import { AppImage } from "@/components/ui/AppImage";
import { EmptyState } from "@/components/ui/EmptyState";
import { slugify } from "@/lib/utils/slug";
import type { CategoryRow } from "@/types";

type Category = CategoryRow & { product_count: number };

function CategoryForm({ category, onDone }: { category: Category | null; onDone: () => void }) {
  const toast = useToast();
  const [pending, startTransition] = useTransition();
  const [errors, setErrors] = useState<Record<string, string[] | undefined>>({});
  const [name, setName] = useState(category?.name ?? "");
  const [slug, setSlug] = useState(category?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(category));

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await saveCategory(fd);
      if (res.ok) {
        toast.success(res.message ?? "Saved.");
        setErrors({});
        onDone();
      } else {
        setErrors(res.fieldErrors ?? {});
        toast.error(res.error);
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      {category && <input type="hidden" name="id" value={category.id} />}
      <Field label="Name" htmlFor="cat-name" errors={errors.name} required>
        <input
          id="cat-name"
          name="name"
          value={name}
          maxLength={80}
          onChange={(e) => {
            setName(e.target.value);
            if (!slugTouched) setSlug(slugify(e.target.value, 100));
          }}
          className="a-input"
        />
      </Field>
      <Field label="Slug" htmlFor="cat-slug" errors={errors.slug} required hint={`/products?category=${slug || "slug"}`}>
        <input
          id="cat-slug"
          name="slug"
          value={slug}
          maxLength={100}
          onChange={(e) => {
            setSlugTouched(true);
            setSlug(e.target.value.toLowerCase().replace(/\s+/g, "-"));
          }}
          onBlur={() => setSlug((s) => slugify(s, 100))}
          className="a-input font-mono text-[13px]"
        />
      </Field>
      <Field label="Description" htmlFor="cat-description" errors={errors.description}>
        <textarea id="cat-description" name="description" rows={3} maxLength={1000} defaultValue={category?.description ?? ""} className="a-input resize-y" />
      </Field>
      <ImageField name="image_url" label="Category image" folder="categories" defaultValue={category?.image_url} aspect="aspect-[16/10]" error={errors.image_url?.[0]} />
      <div className="flex gap-2 pt-1">
        <button type="submit" className="a-btn-primary flex-1" disabled={pending}>
          {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
          {category ? "Save changes" : "Create category"}
        </button>
        {category && (
          <button type="button" className="a-btn-ghost" onClick={onDone} disabled={pending}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export function CategoryManager({ categories }: { categories: Category[] }) {
  const [editing, setEditing] = useState<Category | null>(null);
  const [formKey, setFormKey] = useState(0);

  const reset = () => {
    setEditing(null);
    setFormKey((k) => k + 1);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div>
        {categories.length === 0 ? (
          <EmptyState tone="dark" icon={FolderTree} title="No categories yet" description="Create categories to organise products and power the category filter." />
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {categories.map((c) => (
              <li key={c.id} className={`a-card flex gap-4 p-4 ${editing?.id === c.id ? "ring-1 ring-brand" : ""}`}>
                <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-night-raised">
                  <AppImage src={c.image_url} alt="" fill sizes="64px" className="object-cover" fallbackClassName="bg-night-raised text-night-muted" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{c.name}</p>
                  <p className="truncate font-mono text-xs text-night-muted">{c.slug}</p>
                  <p className="mt-1 text-xs text-night-muted">
                    {c.product_count} {c.product_count === 1 ? "product" : "products"}
                  </p>
                </div>
                <div className="flex flex-col gap-1">
                  <button
                    type="button"
                    className="a-btn-ghost p-2"
                    onClick={() => {
                      setEditing(c);
                      setFormKey((k) => k + 1);
                    }}
                    aria-label={`Edit ${c.name}`}
                    title="Edit"
                  >
                    <Pencil className="h-4 w-4" aria-hidden />
                  </button>
                  <ConfirmAction
                    action={deleteCategory}
                    fields={{ id: c.id }}
                    tone="danger"
                    title={`Delete “${c.name}”?`}
                    description={
                      c.product_count > 0
                        ? `${c.product_count} ${c.product_count === 1 ? "product is" : "products are"} in this category. Choose where to move ${c.product_count === 1 ? "it" : "them"} before deleting.`
                        : "No products use this category. It will be removed permanently."
                    }
                    confirmLabel={c.product_count > 0 ? "Move products & delete" : "Delete category"}
                    triggerClassName="a-btn-ghost p-2 hover:text-red-300"
                    triggerLabel={`Delete ${c.name}`}
                    trigger={<Trash2 className="h-4 w-4" aria-hidden />}
                  >
                    {c.product_count > 0 && (
                      <div>
                        <label htmlFor={`reassign-${c.id}`} className="a-label">
                          Move products to
                        </label>
                        <select id={`reassign-${c.id}`} name="reassign_to" required defaultValue="" className="a-input">
                          <option value="" disabled>
                            Choose a category…
                          </option>
                          <option value="none">Uncategorised</option>
                          {categories
                            .filter((o) => o.id !== c.id)
                            .map((o) => (
                              <option key={o.id} value={o.id}>
                                {o.name}
                              </option>
                            ))}
                        </select>
                      </div>
                    )}
                  </ConfirmAction>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <aside className="a-card h-fit p-5 lg:sticky lg:top-24">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            {editing ? <Pencil className="h-4 w-4 text-brand" aria-hidden /> : <Plus className="h-4 w-4 text-brand" aria-hidden />}
            {editing ? `Edit “${editing.name}”` : "New category"}
          </h2>
          {editing && (
            <button type="button" onClick={reset} className="a-btn-ghost p-1.5" aria-label="Stop editing">
              <X className="h-4 w-4" aria-hidden />
            </button>
          )}
        </div>
        <CategoryForm key={formKey} category={editing} onDone={reset} />
      </aside>
    </div>
  );
}
