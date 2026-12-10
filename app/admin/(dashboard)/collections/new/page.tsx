import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/ui";
import { CollectionForm } from "@/components/admin/CollectionForm";
import { listProductOptions } from "@/lib/data/admin";

export const metadata: Metadata = { title: "New collection" };

export default async function NewCollectionPage() {
  const products = await listProductOptions();
  return (
    <>
      <PageHeader title="New collection" back={{ href: "/admin/collections", label: "All collections" }} />
      <CollectionForm products={products} />
    </>
  );
}
