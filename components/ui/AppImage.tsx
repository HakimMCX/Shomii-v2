import Image, { type ImageProps } from "next/image";
import { ImageIcon } from "lucide-react";
import { isOwnStorageUrl } from "@/lib/utils/storage";
import { cn } from "@/lib/utils/cn";

type Props = Omit<ImageProps, "src" | "alt"> & {
  src: string | null | undefined;
  alt: string;
  fallbackClassName?: string;
};

/**
 * next/image wrapper. Images from this project's Supabase Storage are
 * optimised (resized, AVIF/WebP). Anything else is served as-is so we never
 * run an open image proxy. Missing images get a neutral placeholder.
 */
export function AppImage({ src, alt, className, fallbackClassName, ...rest }: Props) {
  if (!src) {
    return (
      <div
        className={cn(
          "flex h-full w-full items-center justify-center bg-neutral-100 text-neutral-300",
          fallbackClassName,
        )}
        role="img"
        aria-label={alt || "No image"}
      >
        <ImageIcon className="h-8 w-8" aria-hidden />
      </div>
    );
  }
  return <Image src={src} alt={alt} className={className} unoptimized={!isOwnStorageUrl(src)} {...rest} />;
}
