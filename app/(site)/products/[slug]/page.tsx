import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetailView } from "@/components/products/ProductDetailView";
import { getProductBySlug, getRelatedProducts } from "@/lib/data/products";
import { getSiteUrl } from "@/lib/env";

export const revalidate = 300;

// Nothing is prebuilt; each product page is rendered on first visit, then cached (ISR).
export async function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product not found", robots: { index: false } };

  const description =
    product.short_description ?? product.description?.slice(0, 160) ?? `${product.name}, curated by Shomii.`;
  const images = product.main_image ? [{ url: product.main_image, alt: product.name }] : undefined;
  return {
    title: product.name,
    description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: { type: "website", title: product.name, description, url: `/products/${product.slug}`, images },
    twitter: { card: "summary_large_image", title: product.name, description, images: images?.map((i) => i.url) },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const related = await getRelatedProducts(product, 4);
  const url = `${getSiteUrl()}/products/${product.slug}`;

  // Structured data uses only admin-entered facts. No ratings or reviews are invented.
  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.short_description ?? product.description ?? undefined,
    image: [product.main_image, ...product.images].filter(Boolean),
    category: product.category?.name,
    url,
  };
  if (product.price !== null) {
    jsonLd.offers = {
      "@type": "Offer",
      price: Number(product.price).toFixed(2),
      priceCurrency: product.currency,
      // No "availability": Shomii doesn't know the merchant's stock, so it isn't claimed.
      url,
      ...(product.merchant_name ? { seller: { "@type": "Organization", name: product.merchant_name } } : {}),
    };
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <ProductDetailView product={product} related={related} />
    </>
  );
}
