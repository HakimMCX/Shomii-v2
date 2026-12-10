import type { Json } from "@/types/database";
import type { Specification } from "@/types";

/** Safely reads a JSONB column that should contain an array of strings. */
export function toStringArray(value: Json | null | undefined): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((v): v is string => typeof v === "string" && v.trim().length > 0);
}

/** Safely reads a JSONB column that should contain [{ label, value }]. */
export function toSpecifications(value: Json | null | undefined): Specification[] {
  if (!Array.isArray(value)) return [];
  const out: Specification[] = [];
  for (const item of value) {
    if (item && typeof item === "object" && !Array.isArray(item)) {
      const label = item.label;
      const val = item.value;
      if (typeof label === "string" && typeof val === "string" && label.trim() && val.trim()) {
        out.push({ label, value: val });
      }
    }
  }
  return out;
}
