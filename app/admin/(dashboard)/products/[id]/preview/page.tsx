import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductDetailView } from "@/components/products/ProductDetailView";
import { getAdminProductPreview } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Preview" };

/**
 * Renders a product (including drafts) exactly as the public page would,
 * using the admin session. Uses the public site's theme (dark by default).
 */
export default async function ProductPreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getAdminProductPreview(id);
  if (!product) notFound();

  return (
    <div className="relative isolate -mx-4 -my-6 overflow-hidden bg-canvas pb-16 text-ink sm:-mx-6 lg:-mx-8 lg:-my-8">
      <div aria-hidden className="pointer-events-none absolute -top-40 -left-32 -z-10 h-96 w-96 rounded-full bg-brand/20 blur-3xl" />
      <div className="sticky top-16 z-20 flex flex-wrap items-center justify-between gap-2 border-b border-amber-400/30 bg-amber-400/10 px-5 py-2.5 text-sm text-amber-200 backdrop-blur-md light:text-amber-900">
        <span>
          Preview{product.status === "draft" ? " of a draft" : ""}. Visitors {product.status === "draft" ? "can't see this yet" : "see this page"}.
        </span>
        <Link href={`/admin/products/${product.id}/edit`} className="font-medium underline underline-offset-2">
          Back to editor
        </Link>
      </div>
      <ProductDetailView product={product} related={[]} preview />
    </div>
  );
}
