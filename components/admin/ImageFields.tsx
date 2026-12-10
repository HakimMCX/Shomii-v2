"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, Loader2, RefreshCw, Trash2 } from "lucide-react";
import { AppImage } from "@/components/ui/AppImage";
import { uploadImage, type MediaFolder } from "@/lib/utils/upload";
import { useToast } from "@/components/admin/Toast";
import { cn } from "@/lib/utils/cn";

const ACCEPT = "image/jpeg,image/png,image/webp,image/avif,image/gif";

/** Single image with preview, upload, replace and remove. Value is submitted via a hidden input. */
export function ImageField({
  name,
  label,
  folder,
  defaultValue,
  aspect = "aspect-square",
  hint,
  error,
}: {
  name: string;
  label: string;
  folder: MediaFolder;
  defaultValue?: string | null;
  aspect?: string;
  hint?: string;
  error?: string;
}) {
  const [url, setUrl] = useState(defaultValue ?? "");
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const toast = useToast();
  const id = `${name}-file`;

  async function onFile(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    try {
      setUrl(await uploadImage(file, folder));
      toast.success("Image uploaded. Save the form to keep it.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div>
      <span className="a-label">{label}</span>
      <input type="hidden" name={name} value={url} />
      <div
        className={cn(
          "relative overflow-hidden rounded-xl border border-dashed bg-night-raised",
          error ? "border-red-400/60" : "border-night-line",
          aspect,
        )}
      >
        {url ? (
          <AppImage src={url} alt={`${label} preview`} fill sizes="320px" className="object-contain p-2" />
        ) : (
          <label
            htmlFor={id}
            className="absolute inset-0 flex cursor-pointer flex-col items-center justify-center gap-2 text-night-muted hover:text-night-text"
          >
            <ImagePlus className="h-6 w-6" aria-hidden />
            <span className="text-xs">Upload image</span>
          </label>
        )}
        {busy && (
          <div className="absolute inset-0 flex items-center justify-center bg-night/70" role="status">
            <Loader2 className="h-6 w-6 animate-spin text-brand" aria-hidden />
            <span className="sr-only">Uploading</span>
          </div>
        )}
      </div>
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={ACCEPT}
        className="sr-only"
        onChange={(e) => onFile(e.target.files?.[0])}
        disabled={busy}
      />
      <div className="mt-2 flex gap-2">
        {url && (
          <>
            <button type="button" className="a-btn-secondary px-3 py-1.5 text-xs" onClick={() => inputRef.current?.click()} disabled={busy}>
              <RefreshCw className="h-3.5 w-3.5" aria-hidden /> Replace
            </button>
            <button type="button" className="a-btn-ghost px-3 py-1.5 text-xs" onClick={() => setUrl("")} disabled={busy}>
              <Trash2 className="h-3.5 w-3.5" aria-hidden /> Remove
            </button>
          </>
        )}
      </div>
      {hint && !error && <p className="mt-1.5 text-xs text-night-muted">{hint}</p>}
      {error && <p className="mt-1.5 text-xs text-red-300">{error}</p>}
    </div>
  );
}

/** Ordered list of images (product gallery). Submitted as a JSON array in a hidden input. */
export function ImageListField({
  name,
  label,
  folder,
  defaultValue = [],
  max = 12,
}: {
  name: string;
  label: string;
  folder: MediaFolder;
  defaultValue?: string[];
  max?: number;
}) {
  const [urls, setUrls] = useState<string[]>(defaultValue);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const toast = useToast();

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    const room = max - urls.length;
    const list = Array.from(files).slice(0, room);
    if (files.length > room) toast.error(`Only ${max} additional images are allowed.`);
    setBusy(true);
    const uploaded: string[] = [];
    for (const f of list) {
      try {
        uploaded.push(await uploadImage(f, folder));
      } catch (e) {
        toast.error(`${f.name}: ${e instanceof Error ? e.message : "upload failed"}`);
      }
    }
    if (uploaded.length) {
      setUrls((u) => [...u, ...uploaded]);
      toast.success(`${uploaded.length} ${uploaded.length === 1 ? "image" : "images"} uploaded. Save to keep them.`);
    }
    setBusy(false);
    if (inputRef.current) inputRef.current.value = "";
  }

  const move = (i: number, dir: -1 | 1) =>
    setUrls((u) => {
      const next = [...u];
      const j = i + dir;
      if (j < 0 || j >= next.length) return u;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  return (
    <div>
      <span className="a-label">
        {label} <span className="text-night-muted/70">({urls.length}/{max})</span>
      </span>
      <input type="hidden" name={name} value={JSON.stringify(urls)} />
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {urls.map((u, i) => (
          <div key={u} className="group relative aspect-square overflow-hidden rounded-xl border border-night-line bg-night-raised">
            <AppImage src={u} alt={`Additional image ${i + 1}`} fill sizes="160px" className="object-contain p-1.5" />
            <div className="absolute inset-x-1 bottom-1 flex justify-between gap-1 opacity-100 sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="rounded-lg bg-night/80 p-1.5 disabled:opacity-30" aria-label={`Move image ${i + 1} left`}>
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => setUrls((x) => x.filter((_, k) => k !== i))}
                className="rounded-lg bg-red-500/80 p-1.5 text-white"
                aria-label={`Remove image ${i + 1}`}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden />
              </button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === urls.length - 1} className="rounded-lg bg-night/80 p-1.5 disabled:opacity-30" aria-label={`Move image ${i + 1} right`}>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </button>
            </div>
          </div>
        ))}
        {urls.length < max && (
          <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-night-line bg-night-raised text-night-muted hover:text-night-text">
            {busy ? <Loader2 className="h-5 w-5 animate-spin text-brand" aria-hidden /> : <ImagePlus className="h-5 w-5" aria-hidden />}
            <span className="text-xs">{busy ? "Uploading..." : "Add images"}</span>
            <input
              ref={inputRef}
              type="file"
              accept={ACCEPT}
              multiple
              className="sr-only"
              onChange={(e) => onFiles(e.target.files)}
              disabled={busy}
            />
          </label>
        )}
      </div>
      <p className="mt-1.5 text-xs text-night-muted">JPG, PNG, WebP, AVIF or GIF. Large photos are resized to 2000px automatically.</p>
    </div>
  );
}
