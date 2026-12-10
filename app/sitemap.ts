import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/env";
import { getSitemapProducts } from "@/lib/data/products";
import { getSitemapCollections } from "@/lib/data/collections";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  const staticPages: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: "daily", priority: 1 },
    { url: `${base}/products`, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/collections`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/about`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/contact`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/affiliate-disclosure`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/privacy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/terms`, changeFrequency: "yearly", priority: 0.2 },
  ];

  try {
    const [products, collections] = await Promise.all([getSitemapProducts(), getSitemapCollections()]);
    return [
      ...staticPages,
      ...products.map((p) => ({
        url: `${base}/products/${p.slug}`,
        lastModified: p.updated_at,
        changeFrequency: "weekly" as const,
        priority: 0.8,
      })),
      ...collections.map((c) => ({
        url: `${base}/collections/${c.slug}`,
        lastModified: c.updated_at,
        changeFrequency: "weekly" as const,
        priority: 0.7,
      })),
    ];
  } catch (error) {
    // Serve the static part rather than failing the whole sitemap.
    console.error("[sitemap]", error);
    return staticPages;
  }
}
