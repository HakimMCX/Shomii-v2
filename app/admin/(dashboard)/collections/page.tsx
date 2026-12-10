import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, EyeOff, Layers, Pencil, Plus, Send, Star, Trash2 } from "lucide-react";
import { PageHeader, StatusBadge } from "@/components/admin/ui";
import { ConfirmAction } from "@/components/admin/ConfirmAction";
import { AppImage } from "@/components/ui/AppImage";
import { Alert } from "@/components/ui/Alert";
import { EmptyState } from "@/components/ui/EmptyState";
import { listAdminCollections } from "@/lib/data/admin";
import { deleteCollection, setCollectionStatus } from "@/lib/actions/collections";
import { formatDate } from "@/lib/utils/format";
import { firstParam, type SearchParams } from "@/lib/utils/params";

export const metadata: Metadata = { title: "Collections" };

export default async function AdminCollectionsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const collections = await listAdminCollections();

  return (
    <>
      <PageHeader
        title="Collections"
        description="Hand-ordered lists of products, like “Essential Tech for Students”."
        actions={
          <Link href="/admin/collections/new" className="a-btn-primary">
            <Plus className="h-4 w-4" aria-hidden /> New collection
          </Link>
        }
      />
      {firstParam(sp.deleted) && (
        <Alert kind="success" tone="dark" className="mb-4">
          Collection deleted.
        </Alert>
      )}

      {collections.length === 0 ? (
        <EmptyState
          tone="dark"
          icon={Layers}
          title="No collections yet"
          description="Group products into themed lists for visitors to browse."
          action={
            <Link href="/admin/collections/new" className="a-btn-primary">
              <Plus className="h-4 w-4" aria-hidden /> New collection
            </Link>
          }
        />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {collections.map((c) => (
            <li key={c.id} className="a-card overflow-hidden">
              <div className="relative aspect-[16/8] bg-night-raised">
                <AppImage src={c.cover_image} alt="" fill sizes="(min-width: 1280px) 33vw, 50vw" className="object-cover" fallbackClassName="bg-night-raised text-night-muted" />
                <div className="absolute top-3 left-3 flex gap-1.5">
                  <StatusBadge status={c.status} />
                  {c.is_featured && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 px-2 py-0.5 text-[11px] font-medium text-amber-200 ring-1 ring-amber-400/30 ring-inset">
                      <Star className="h-3 w-3" aria-hidden /> Featured
                    </span>
                  )}
                </div>
              </div>
              <div className="p-4">
                <Link href={`/admin/collections/${c.id}/edit`} className="block truncate font-medium hover:text-brand">
                  {c.title}
                </Link>
                <p className="mt-0.5 text-xs text-night-muted">
                  {c.product_count} {c.product_count === 1 ? "product" : "products"} · Updated {formatDate(c.updated_at)}
                </p>
                <div className="mt-3 flex items-center gap-0.5 border-t border-night-line pt-3">
                  <Link href={`/admin/collections/${c.id}/edit`} className="a-btn-ghost p-2" aria-label={`Edit ${c.title}`} title="Edit">
                    <Pencil className="h-4 w-4" aria-hidden />
                  </Link>
                  {c.status === "published" && (
                    <Link href={`/collections/${c.slug}`} target="_blank" className="a-btn-ghost p-2" aria-label={`View ${c.title} on site (opens in a new tab)`} title="View on site">
                      <ExternalLink className="h-4 w-4" aria-hidden />
                    </Link>
                  )}
                  <ConfirmAction
                    action={setCollectionStatus}
                    fields={{ id: c.id, status: c.status === "published" ? "draft" : "published" }}
                    skipConfirm
                    title=""
                    triggerClassName="a-btn-ghost p-2"
                    triggerLabel={c.status === "published" ? `Unpublish ${c.title}` : `Publish ${c.title}`}
                    trigger={c.status === "published" ? <EyeOff className="h-4 w-4" aria-hidden /> : <Send className="h-4 w-4" aria-hidden />}
                  />
                  <div className="ml-auto">
                    <ConfirmAction
                      action={deleteCollection}
                      fields={{ id: c.id }}
                      tone="danger"
                      title={`Delete “${c.title}”?`}
                      description="The collection is removed. Its products are not deleted."
                      confirmLabel="Delete collection"
                      triggerClassName="a-btn-ghost p-2 hover:text-red-300"
                      triggerLabel={`Delete ${c.title}`}
                      trigger={<Trash2 className="h-4 w-4" aria-hidden />}
                    />
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
