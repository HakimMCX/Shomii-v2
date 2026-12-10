import { STORAGE_BUCKET, SUPABASE_URL } from "@/lib/env";

const PUBLIC_PREFIX = `/storage/v1/object/public/${STORAGE_BUCKET}/`;

/**
 * Returns the object path inside the media bucket for a public URL that
 * belongs to this project, or null for anything else (external URLs).
 */
export function storagePathFromUrl(url: string | null | undefined): string | null {
  if (!url || !SUPABASE_URL) return null;
  try {
    const parsed = new URL(url);
    const base = new URL(SUPABASE_URL);
    if (parsed.host !== base.host) return null;
    if (!parsed.pathname.startsWith(PUBLIC_PREFIX)) return null;
    const path = decodeURIComponent(parsed.pathname.slice(PUBLIC_PREFIX.length));
    return path && !path.includes("..") ? path : null;
  } catch {
    return null;
  }
}

/** True for images hosted in this project's Supabase Storage (optimisable by next/image). */
export function isOwnStorageUrl(url: string | null | undefined): boolean {
  return storagePathFromUrl(url) !== null;
}

export const IMAGE_MAX_BYTES = 5 * 1024 * 1024;
export const IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"];
