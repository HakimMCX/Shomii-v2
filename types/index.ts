import type { Tables } from "./database";

export type ProductRow = Tables<"products">;
export type CategoryRow = Tables<"categories">;
export type CollectionRow = Tables<"collections">;
export type SiteSettings = Tables<"site_settings">;
export type ContactMessage = Tables<"contact_messages">;

export type Specification = { label: string; value: string };

export type ProductStatus = "draft" | "published";
export type AffiliateStatus = "active" | "inactive";

/** Product as shown on cards and listing pages. */
export type ProductSummary = {
  id: string;
  name: string;
  slug: string;
  short_description: string | null;
  price: number | null;
  original_price: number | null;
  currency: string;
  main_image: string | null;
  is_featured: boolean;
  affiliate_status: AffiliateStatus;
  merchant_name: string | null;
  click_count: number;
  published_at: string | null;
  category: { name: string; slug: string } | null;
};

/** Product with all public detail fields, JSON columns parsed. */
export type ProductDetail = ProductSummary & {
  description: string | null;
  images: string[];
  pros: string[];
  cons: string[];
  specifications: Specification[];
  recommendation: string | null;
  category_id: string | null;
  status: ProductStatus;
  affiliate_url_present: boolean;
};

export type CollectionSummary = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  cover_image: string | null;
  product_count: number;
};

/** Result returned by server actions to client forms. */
export type ActionResult<T = undefined> =
  | { ok: true; message?: string; data?: T }
  | {
      ok: false;
      error: string;
      fieldErrors?: Record<string, string[] | undefined>;
      /** Submitted values, so a form can re-fill fields after React resets it. */
      values?: Record<string, string>;
    };
