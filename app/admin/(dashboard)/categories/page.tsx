import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/ui";
import { CategoryManager } from "@/components/admin/CategoryManager";
import { listCategoriesWithCounts } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Categories" };

export default async function AdminCategoriesPage() {
  const categories = await listCategoriesWithCounts();
  return (
    <>
      <PageHeader title="Categories" description="Group products so visitors can browse and filter them." />
      <CategoryManager categories={categories} />
    </>
  );
}
