"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, X } from "lucide-react";
import type { Specification } from "@/types";

type Row<T> = { key: number; value: T };
let seq = 0;
const wrap = <T,>(values: T[]): Row<T>[] => values.map((value) => ({ key: ++seq, value }));

function moveRow<T>(rows: Row<T>[], i: number, dir: -1 | 1) {
  const j = i + dir;
  if (j < 0 || j >= rows.length) return rows;
  const next = [...rows];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

/** Editable list of short strings (pros / cons). Submitted as a JSON array. */
export function StringListEditor({
  name,
  label,
  placeholder,
  defaultValue = [],
  max = 20,
  error,
}: {
  name: string;
  label: string;
  placeholder: string;
  defaultValue?: string[];
  max?: number;
  error?: string;
}) {
  const [rows, setRows] = useState(() => wrap(defaultValue.length ? defaultValue : [""]));
  const values = rows.map((r) => r.value.trim()).filter(Boolean);

  return (
    <fieldset>
      <legend className="a-label">{label}</legend>
      <input type="hidden" name={name} value={JSON.stringify(values)} />
      <ul className="space-y-2">
        {rows.map((row, i) => (
          <li key={row.key} className="flex items-center gap-1.5">
            <label className="sr-only" htmlFor={`${name}-${row.key}`}>
              {label} {i + 1}
            </label>
            <input
              id={`${name}-${row.key}`}
              value={row.value}
              maxLength={300}
              placeholder={placeholder}
              onChange={(e) =>
                setRows((rs) => rs.map((r) => (r.key === row.key ? { ...r, value: e.target.value } : r)))
              }
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  if (rows.length < max) setRows((rs) => [...rs, ...wrap([""])]);
                }
              }}
              className="a-input"
            />
            <button type="button" className="a-btn-ghost p-2" onClick={() => setRows((rs) => moveRow(rs, i, -1))} disabled={i === 0} aria-label={`Move ${label.toLowerCase()} ${i + 1} up`}>
              <ArrowUp className="h-4 w-4" aria-hidden />
            </button>
            <button type="button" className="a-btn-ghost p-2" onClick={() => setRows((rs) => moveRow(rs, i, 1))} disabled={i === rows.length - 1} aria-label={`Move ${label.toLowerCase()} ${i + 1} down`}>
              <ArrowDown className="h-4 w-4" aria-hidden />
            </button>
            <button
              type="button"
              className="a-btn-ghost p-2 hover:text-red-300"
              onClick={() => setRows((rs) => (rs.length === 1 ? wrap([""]) : rs.filter((r) => r.key !== row.key)))}
              aria-label={`Remove ${label.toLowerCase()} ${i + 1}`}
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      {rows.length < max && (
        <button type="button" className="a-btn-ghost mt-2 px-3 py-1.5 text-xs" onClick={() => setRows((rs) => [...rs, ...wrap([""])])}>
          <Plus className="h-3.5 w-3.5" aria-hidden /> Add another
        </button>
      )}
      {error && <p className="mt-1.5 text-xs text-red-300">{error}</p>}
    </fieldset>
  );
}

/** Editable label/value table for product specifications. */
export function SpecEditor({
  name,
  defaultValue = [],
  error,
}: {
  name: string;
  defaultValue?: Specification[];
  error?: string;
}) {
  const [rows, setRows] = useState(() => wrap(defaultValue.length ? defaultValue : [{ label: "", value: "" }]));
  const values = rows
    .map((r) => ({ label: r.value.label.trim(), value: r.value.value.trim() }))
    .filter((s) => s.label && s.value);

  const update = (key: number, patch: Partial<Specification>) =>
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, value: { ...r.value, ...patch } } : r)));

  return (
    <fieldset>
      <legend className="a-label">Specifications</legend>
      <input type="hidden" name={name} value={JSON.stringify(values)} />
      <ul className="space-y-2">
        {rows.map((row, i) => (
          <li key={row.key} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto_auto_auto] items-center gap-1.5">
            <input
              aria-label={`Specification ${i + 1} name`}
              value={row.value.label}
              maxLength={80}
              placeholder="e.g. Battery life"
              onChange={(e) => update(row.key, { label: e.target.value })}
              className="a-input"
            />
            <input
              aria-label={`Specification ${i + 1} value`}
              value={row.value.value}
              maxLength={300}
              placeholder="e.g. Up to 30 hours"
              onChange={(e) => update(row.key, { value: e.target.value })}
              className="a-input"
            />
            <button type="button" className="a-btn-ghost p-2" onClick={() => setRows((rs) => moveRow(rs, i, -1))} disabled={i === 0} aria-label={`Move specification ${i + 1} up`}>
              <ArrowUp className="h-4 w-4" aria-hidden />
            </button>
            <button type="button" className="a-btn-ghost p-2" onClick={() => setRows((rs) => moveRow(rs, i, 1))} disabled={i === rows.length - 1} aria-label={`Move specification ${i + 1} down`}>
              <ArrowDown className="h-4 w-4" aria-hidden />
            </button>
            <button
              type="button"
              className="a-btn-ghost p-2 hover:text-red-300"
              onClick={() =>
                setRows((rs) => (rs.length === 1 ? wrap([{ label: "", value: "" }]) : rs.filter((r) => r.key !== row.key)))
              }
              aria-label={`Remove specification ${i + 1}`}
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      {rows.length < 40 && (
        <button
          type="button"
          className="a-btn-ghost mt-2 px-3 py-1.5 text-xs"
          onClick={() => setRows((rs) => [...rs, ...wrap([{ label: "", value: "" }])])}
        >
          <Plus className="h-3.5 w-3.5" aria-hidden /> Add specification
        </button>
      )}
      <p className="mt-1.5 text-xs text-night-muted">Rows missing a name or value are ignored. Only enter specs you have verified.</p>
      {error && <p className="mt-1.5 text-xs text-red-300">{error}</p>}
    </fieldset>
  );
}
