"use client";

import { useState } from "react";
import { AppImage } from "@/components/ui/AppImage";
import { cn } from "@/lib/utils/cn";

export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [index, setIndex] = useState(0);
  const current = images[index] ?? null;

  return (
    <div className="space-y-3">
      <div className="glass rounded-[2rem] p-3">
        <div className="glass-tile relative aspect-square overflow-hidden rounded-[1.5rem]">
          <AppImage
            key={current ?? "none"}
            src={current}
            alt={images.length > 1 ? `${name}, image ${index + 1} of ${images.length}` : name}
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="animate-fade-up object-contain p-6 sm:p-10"
            fallbackClassName="bg-transparent text-neutral-300"
          />
        </div>
      </div>
      {images.length > 1 && (
        <div className="grid grid-cols-5 gap-2 sm:gap-3" role="group" aria-label="Product images">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show image ${i + 1}`}
              aria-pressed={i === index}
              className={cn(
                "glass-tile relative aspect-square overflow-hidden rounded-xl border-2 transition-all",
                i === index
                  ? "border-brand shadow-[0_0_0_4px_rgb(44_192_203/0.2)]"
                  : "border-transparent opacity-70 hover:opacity-100",
              )}
            >
              <AppImage src={src} alt="" fill sizes="96px" className="object-contain p-1.5" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
