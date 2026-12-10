"use client";

import { createClient } from "@/lib/supabase/client";
import { STORAGE_BUCKET } from "@/lib/env";
import { IMAGE_MAX_BYTES, IMAGE_MIME_TYPES } from "@/lib/utils/storage";

export type MediaFolder = "products" | "categories" | "collections" | "site";

const MAX_DIMENSION = 2000;
const EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};

export function validateImageFile(file: File): string | null {
  if (!IMAGE_MIME_TYPES.includes(file.type)) return "Use a JPG, PNG, WebP, AVIF or GIF image.";
  if (file.size > IMAGE_MAX_BYTES * 4) return "That image is too large (max 20 MB before compression).";
  return null;
}

/**
 * Downscales large photos to at most 2000px and re-encodes them as WebP in the
 * browser. Smaller uploads mean faster pages and less storage. GIFs and small
 * files are uploaded unchanged.
 */
async function optimise(file: File): Promise<Blob> {
  if (file.type === "image/gif") return file;
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return file; // Browser can't decode it (e.g. AVIF on older Safari); upload as-is.
  }
  const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size <= 800 * 1024) {
    bitmap.close();
    return file;
  }
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    return file;
  }
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.86));
  // Keep the original if WebP encoding isn't supported or didn't help.
  return blob && blob.type === "image/webp" && blob.size < file.size ? blob : file;
}

/** Uploads an image to the media bucket and returns its public URL. Throws with a readable message. */
export async function uploadImage(file: File, folder: MediaFolder): Promise<string> {
  const invalid = validateImageFile(file);
  if (invalid) throw new Error(invalid);

  const body = await optimise(file);
  if (body.size > IMAGE_MAX_BYTES) throw new Error("Image is larger than 5 MB even after compression. Try a smaller file.");

  const type = body.type || file.type;
  const path = `${folder}/${crypto.randomUUID()}.${EXT[type] ?? "jpg"}`;
  const supabase = createClient();
  const { error } = await supabase.storage.from(STORAGE_BUCKET).upload(path, body, {
    contentType: type,
    cacheControl: "31536000",
    upsert: false,
  });
  if (error) {
    const msg = /row-level security|unauthori[sz]ed|403/i.test(error.message)
      ? "Upload not allowed. Make sure you're signed in as an admin and the storage migration has been run."
      : error.message;
    throw new Error(msg);
  }
  return supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path).data.publicUrl;
}
