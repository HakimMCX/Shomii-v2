import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, PackageOpen } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { EmptyState } from "@/components/ui/EmptyState";
import { AppImage } from "@/components/ui/AppImage";
import { ProductGrid } from "@/components/products/ProductCard";
import { getCollectionBySlug } from "@/lib/data/collections";

export const revalidate = 300;

// Rendered on first visit, then cached (ISR).
export async function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug);
  if (!collection) return { title: "Collection not found", robots: { index: false } };
  const description = collection.description ?? `${collection.title}: a curated collection on Shomii.`;
  return {
    title: collection.title,
    description,
    alternates: { canonical: `/collections/${collection.slug}` },
    openGraph: {
      title: collection.title,
      description,
      url: `/collections/${collection.slug}`,
      images: collection.cover_image ? [{ url: collection.cover_image, alt: collection.title }] : undefined,
    },
  };
}

export default async function CollectionPage({ params }: Props) {
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug);
  if (!collection) notFound();

  return (
    <>
      <Container className="pt-8 sm:pt-12">
        <Link href="/collections" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
          <ArrowLeft className="h-4 w-4" aria-hidden /> All collections
        </Link>

        <header className="mt-6 grid items-end gap-8 lg:grid-cols-2">
          <div>
            <p className="mb-2 text-xs font-semibold tracking-[0.16em] text-brand-strong uppercase">Collection</p>
            <h1 className="text-4xl font-semibold tracking-[-0.04em] text-ink sm:text-5xl">{collection.title}</h1>
            {collection.description && (
              <p className="mt-4 max-w-xl text-[17px] leading-relaxed whitespace-pre-line text-muted">
                {collection.description}
              </p>
            )}
            <p className="mt-4 text-sm text-neutral-500">
              {collection.products.length} {collection.products.length === 1 ? "product" : "products"}
            </p>
          </div>
          {collection.cover_image && (
            <div className="relative aspect-[16/10] overflow-hidden rounded-[1.75rem] border border-line bg-neutral-100">
              <AppImage
                src={collection.cover_image}
                alt={collection.title}
                fill
                priority
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
          )}
        </header>
      </Container>

      <Container className="mt-14">
        {collection.products.length > 0 ? (
          <ProductGrid products={collection.products} priorityCount={4} />
        ) : (
          <EmptyState
            icon={PackageOpen}
            title="This collection is being put together"
            description="Products will show up here soon."
            action={
              <Link href="/products" className="btn-outline">
                Browse all products
              </Link>
            }
          />
        )}
      </Container>
    </>
  );
}
