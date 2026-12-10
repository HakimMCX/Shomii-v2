"use client";

import { useState, useTransition } from "react";
import { HardDrive, Loader2, ScanSearch, Trash2 } from "lucide-react";
import { deleteUnusedImages, findUnusedImages, type UnusedImage } from "@/lib/actions/settings";
import { useToast } from "@/components/admin/Toast";
import { ConfirmAction } from "@/components/admin/ConfirmAction";
import { Section } from "@/components/admin/FormBits";
import { AppImage } from "@/components/ui/AppImage";
import { formatDate } from "@/lib/utils/format";

function kb(bytes: number | null) {
  if (bytes === null) return "";
  return bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function StorageCleanup() {
  const toast = useToast();
  const [pending, startTransition] = useTransition();
  const [images, setImages] = useState<UnusedImage[] | null>(null);

  const scan = () =>
    startTransition(async () => {
      const res = await findUnusedImages();
      if (res.ok) setImages(res.data ?? []);
      else toast.error(res.error);
    });

  const remove = async (fd: FormData) => {
    const res = await deleteUnusedImages(fd);
    if (res.ok) {
      const removed = new Set(fd.getAll("path"));
      setImages((imgs) => (imgs ?? []).filter((i) => !removed.has(i.path)));
    }
    return res;
  };

  const total = (images ?? []).reduce((s, i) => s + (i.size ?? 0), 0);

  return (
    <Section
      title="Storage cleanup"
      description="Find uploaded images that no product, category, collection or setting uses. Files uploaded in the last hour are skipped."
    >
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={scan} className="a-btn-secondary" disabled={pending}>
          {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <ScanSearch className="h-4 w-4" aria-hidden />}
          Scan for unused images
        </button>
        {images && images.length > 0 && (
          <ConfirmAction
            action={remove}
            fields={{}}
            tone="danger"
            title={`Delete ${images.length} unused ${images.length === 1 ? "image" : "images"}?`}
            description="These files are not referenced anywhere. They will be permanently removed from storage."
            confirmLabel="Delete images"
            triggerClassName="a-btn-danger"
            trigger={
              <>
                <Trash2 className="h-4 w-4" aria-hidden /> Delete all ({kb(total)})
              </>
            }
          >
            {images.map((i) => (
              <input key={i.path} type="hidden" name="path" value={i.path} />
            ))}
          </ConfirmAction>
        )}
      </div>

      {images && images.length === 0 && (
        <p className="flex items-center gap-2 text-sm text-night-muted">
          <HardDrive className="h-4 w-4" aria-hidden /> No unused images found.
        </p>
      )}
      {images && images.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {images.map((i) => (
            <li key={i.path} className="overflow-hidden rounded-xl border border-night-line bg-night-raised">
              <div className="relative aspect-square">
                <AppImage src={i.url} alt="" fill sizes="160px" className="object-contain p-1.5" />
              </div>
              <p className="truncate px-2 pt-1.5 font-mono text-[10px] text-night-muted" title={i.path}>
                {i.path}
              </p>
              <p className="px-2 pb-2 text-[10px] text-night-muted">
                {kb(i.size)} · {formatDate(i.created_at)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
