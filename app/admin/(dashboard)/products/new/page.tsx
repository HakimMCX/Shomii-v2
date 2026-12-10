import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/ui";
import { ProductForm } from "@/components/admin/ProductForm";
import { listCategoryOptions } from "@/lib/data/admin";

export const metadata: Metadata = { title: "New product" };

export default async function NewProductPage() {
  const categories = await listCategoryOptions();
  return (
    <>
      <PageHeader title="New product" back={{ href: "/admin/products", label: "All products" }} />
      <ProductForm categories={categories} />
    </>
  );
}
