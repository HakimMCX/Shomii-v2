import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductDetailView } from "@/components/products/ProductDetailView";
import { getAdminProductPreview } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Preview" };

/**
 * Renders a product (including drafts) exactly as the public page would,
 * using the admin session. Shown on a light background to match the site.
 */
export default async function ProductPreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getAdminProductPreview(id);
  if (!product) notFound();

  return (
    <div className="-mx-4 -my-6 bg-canvas pb-16 text-ink [color-scheme:light] sm:-mx-6 lg:-mx-8 lg:-my-8">
      <div className="sticky top-16 z-20 flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 bg-amber-50 px-5 py-2.5 text-sm text-amber-900">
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
