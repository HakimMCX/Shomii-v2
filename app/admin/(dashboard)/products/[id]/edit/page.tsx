import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Copy, ExternalLink, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/admin/ui";
import { ProductForm } from "@/components/admin/ProductForm";
import { ConfirmAction } from "@/components/admin/ConfirmAction";
import { Alert } from "@/components/ui/Alert";
import { getAdminProduct, listCategoryOptions } from "@/lib/data/admin";
import { deleteProduct, duplicateProduct } from "@/lib/actions/products";
import { firstParam, type SearchParams } from "@/lib/utils/params";

export const metadata: Metadata = { title: "Edit product" };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<SearchParams> };

export default async function EditProductPage({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = await searchParams;
  const [product, categories] = await Promise.all([getAdminProduct(id), listCategoryOptions()]);
  if (!product) notFound();

  const live = product.status === "published" && product.published_at && new Date(product.published_at) <= new Date();

  return (
    <>
      <PageHeader
        title={product.name}
        back={{ href: "/admin/products", label: "All products" }}
        actions={
          <>
            {live && (
              <Link href={`/products/${product.slug}`} target="_blank" className="a-btn-ghost">
                <ExternalLink className="h-4 w-4" aria-hidden /> View live
                <span className="sr-only">(opens in a new tab)</span>
              </Link>
            )}
            <ConfirmAction
              action={duplicateProduct}
              fields={{ id: product.id }}
              title="Duplicate this product?"
              description="Unsaved changes on this page won't be copied. The copy starts as an unfeatured draft."
              confirmLabel="Duplicate"
              triggerClassName="a-btn-secondary"
              trigger={
                <>
                  <Copy className="h-4 w-4" aria-hidden /> Duplicate
                </>
              }
            />
            <ConfirmAction
              action={deleteProduct}
              fields={{ id: product.id, redirect: "list" }}
              tone="danger"
              title="Delete this product?"
              description="This permanently removes the product, its click history and its place in any collections."
              confirmLabel="Delete product"
              triggerClassName="a-btn-danger"
              trigger={
                <>
                  <Trash2 className="h-4 w-4" aria-hidden /> Delete
                </>
              }
            />
          </>
        }
      />
      {firstParam(sp.created) && (
        <Alert kind="success" tone="dark" className="mb-6">
          Product created.
        </Alert>
      )}
      {firstParam(sp.duplicated) && (
        <Alert kind="success" tone="dark" className="mb-6">
          Copy created as a draft. Update the name and slug, then publish when ready.
        </Alert>
      )}
      <ProductForm key={product.updated_at} product={product} categories={categories} />
    </>
  );
}
