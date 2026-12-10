import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/admin/ui";
import { CollectionForm } from "@/components/admin/CollectionForm";
import { ConfirmAction } from "@/components/admin/ConfirmAction";
import { Alert } from "@/components/ui/Alert";
import { getAdminCollection, listProductOptions } from "@/lib/data/admin";
import { deleteCollection } from "@/lib/actions/collections";
import { firstParam, type SearchParams } from "@/lib/utils/params";

export const metadata: Metadata = { title: "Edit collection" };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<SearchParams> };

export default async function EditCollectionPage({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = await searchParams;
  const [collection, products] = await Promise.all([getAdminCollection(id), listProductOptions()]);
  if (!collection) notFound();

  return (
    <>
      <PageHeader
        title={collection.title}
        back={{ href: "/admin/collections", label: "All collections" }}
        actions={
          <>
            {collection.status === "published" && (
              <Link href={`/collections/${collection.slug}`} target="_blank" className="a-btn-ghost">
                <ExternalLink className="h-4 w-4" aria-hidden /> View live
                <span className="sr-only">(opens in a new tab)</span>
              </Link>
            )}
            <ConfirmAction
              action={deleteCollection}
              fields={{ id: collection.id, redirect: "list" }}
              tone="danger"
              title="Delete this collection?"
              description="The collection is removed. Its products are not deleted."
              confirmLabel="Delete collection"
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
          Collection created.
        </Alert>
      )}
      <CollectionForm key={collection.updated_at} collection={collection} products={products} />
    </>
  );
}
