import "server-only";
import { revalidatePath } from "next/cache";
import type { PostgrestError } from "@supabase/supabase-js";

export function formString(formData: FormData, key: string): string {
  const v = formData.get(key);
  return typeof v === "string" ? v : "";
}

/** Parses a hidden JSON input that should contain an array. Invalid JSON becomes []. */
export function formJsonArray(formData: FormData, key: string): unknown[] {
  try {
    const parsed: unknown = JSON.parse(formString(formData, key) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function isUuid(v: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
}

/** Turns common Postgres errors into messages an admin can act on. */
export function describeDbError(error: PostgrestError, entity: string): string {
  console.error(`[admin] ${entity}:`, error.code, error.message);
  switch (error.code) {
    case "23505":
      return `Another ${entity} already uses that slug. Choose a different one.`;
    case "23001": // restrict_violation (ON DELETE RESTRICT)
    case "23503": // foreign_key_violation
      return `This ${entity} is linked to other records, or a selected item no longer exists.`;
    case "23514":
      return `Some values are not allowed (${error.message.match(/"([^"]+)"/)?.[1] ?? "check constraint"}).`;
    case "42501":
      return "You don't have permission to do that. Please sign in again as an admin.";
    default:
      return `Couldn't save the ${entity}. ${error.message}`;
  }
}

/** Public pages are statically cached; refresh everything after admin edits. */
export function revalidateSite() {
  revalidatePath("/", "layout");
}
