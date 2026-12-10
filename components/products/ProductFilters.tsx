"use client";

import Form from "next/form";
import Link from "next/link";
import { useRef } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { CategoryRow } from "@/types";

type Props = {
  categories: Pick<CategoryRow, "id" | "name" | "slug">[];
  sorts: { value: string; label: string }[];
  current: { q: string; category: string; min: string; max: string; sort: string };
};

/**
 * GET form, so filters work without JavaScript and every result is a
 * shareable URL. Selects submit on change for a faster feel.
 */
export function ProductFilters({ categories, sorts, current }: Props) {
  const formRef = useRef<HTMLFormElement>(null);
  const submit = () => formRef.current?.requestSubmit();
  const hasFilters = Boolean(current.q || current.category || current.min || current.max);

  return (
    <Form ref={formRef} action="/products" className="rounded-[var(--radius-card)] border border-line bg-surface p-4 sm:p-5">
      <div className="grid gap-3 md:grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)_minmax(0,1.4fr)_minmax(0,1.2fr)_auto]">
        <div className="relative">
          <label htmlFor="filter-q" className="sr-only">
            Search by product name
          </label>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-400" aria-hidden />
          <input
            id="filter-q"
            name="q"
            type="search"
            defaultValue={current.q}
            maxLength={100}
            placeholder="Search products"
            className="field-input pl-10"
          />
        </div>

        <div>
          <label htmlFor="filter-category" className="sr-only">
            Category
          </label>
          <select
            id="filter-category"
            name="category"
            defaultValue={current.category}
            onChange={submit}
            className="field-input"
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <fieldset className="flex items-center gap-2">
          <legend className="sr-only">Price range (RM)</legend>
          <label htmlFor="filter-min" className="sr-only">
            Minimum price
          </label>
          <input
            id="filter-min"
            name="min"
            type="number"
            inputMode="decimal"
            min={0}
            step="1"
            defaultValue={current.min}
            placeholder="Min RM"
            className="field-input"
          />
          <span className="text-neutral-300" aria-hidden>
            –
          </span>
          <label htmlFor="filter-max" className="sr-only">
            Maximum price
          </label>
          <input
            id="filter-max"
            name="max"
            type="number"
            inputMode="decimal"
            min={0}
            step="1"
            defaultValue={current.max}
            placeholder="Max RM"
            className="field-input"
          />
        </fieldset>

        <div>
          <label htmlFor="filter-sort" className="sr-only">
            Sort by
          </label>
          <select id="filter-sort" name="sort" defaultValue={current.sort} onChange={submit} className="field-input">
            {sorts.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        <button type="submit" className="btn-primary h-[42px]">
          <SlidersHorizontal className="h-4 w-4" aria-hidden /> Apply
        </button>
      </div>

      {hasFilters && (
        <div className="mt-3 flex justify-end">
          <Link href="/products" className="inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-ink">
            <X className="h-3.5 w-3.5" aria-hidden /> Clear filters
          </Link>
        </div>
      )}
    </Form>
  );
}
