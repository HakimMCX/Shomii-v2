import { z } from "zod";
import { SLUG_PATTERN } from "@/lib/utils/slug";

const optionalText = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, { error: `${label} must be ${max.toLocaleString()} characters or fewer.` })
    .transform((v) => (v === "" ? null : v));

const slug = (max: number) =>
  z
    .string()
    .trim()
    .min(1, { error: "Slug is required." })
    .max(max, { error: `Slug must be ${max} characters or fewer.` })
    .regex(SLUG_PATTERN, { error: "Use lowercase letters, numbers and single hyphens only." });

const httpUrl = z
  .string()
  .trim()
  .max(2048, { error: "URL is too long." })
  .refine(
    (v) => {
      try {
        const u = new URL(v);
        return u.protocol === "https:" || u.protocol === "http:";
      } catch {
        return false;
      }
    },
    { error: "Enter a full URL starting with https://" },
  );

const optionalUrl = z.union([z.literal("").transform(() => null), httpUrl]);

const money = (label: string) =>
  z
    .string()
    .trim()
    .transform((v, ctx) => {
      if (v === "") return null;
      const n = Number(v.replace(/,/g, ""));
      if (!Number.isFinite(n) || n < 0 || n >= 10_000_000_000) {
        ctx.addIssue({ code: "custom", message: `${label} must be a positive number.` });
        return z.NEVER;
      }
      return Math.round(n * 100) / 100;
    });

const uuidOrNull = z
  .string()
  .trim()
  .transform((v) => (v === "" || v === "none" ? null : v))
  .pipe(z.uuid({ error: "Choose a valid option." }).nullable());

export const productSchema = z
  .object({
    name: z.string().trim().min(1, { error: "Product name is required." }).max(160, { error: "Name is too long." }),
    slug: slug(180),
    short_description: optionalText(300, "Short description"),
    description: optionalText(10000, "Description"),
    category_id: uuidOrNull,
    price: money("Price"),
    original_price: money("Original price"),
    currency: z
      .string()
      .trim()
      .regex(/^[A-Z]{3}$/, { error: "Use a 3-letter currency code, e.g. MYR." })
      .default("MYR"),
    main_image: optionalUrl,
    images: z.array(httpUrl).max(12, { error: "Up to 12 additional images." }),
    merchant_name: optionalText(80, "Merchant name"),
    affiliate_url: optionalUrl,
    affiliate_status: z.enum(["active", "inactive"]),
    pros: z.array(z.string().trim().min(1).max(300, { error: "Each pro must be 300 characters or fewer." })).max(20),
    cons: z.array(z.string().trim().min(1).max(300, { error: "Each con must be 300 characters or fewer." })).max(20),
    specifications: z
      .array(
        z.object({
          label: z.string().trim().min(1).max(80, { error: "Specification names must be 80 characters or fewer." }),
          value: z.string().trim().min(1).max(300, { error: "Specification values must be 300 characters or fewer." }),
        }),
      )
      .max(40),
    recommendation: optionalText(5000, "Recommendation"),
    is_featured: z.boolean(),
    status: z.enum(["draft", "published"]),
    published_at: z.string().nullable(),
  })
  .superRefine((p, ctx) => {
    if (p.status === "published" && p.price === null) {
      ctx.addIssue({ code: "custom", path: ["price"], message: "A price is required before publishing." });
    }
    if (p.affiliate_status === "active" && !p.affiliate_url) {
      ctx.addIssue({
        code: "custom",
        path: ["affiliate_url"],
        message: "Add an affiliate URL, or set the link to inactive.",
      });
    }
    if (p.original_price !== null && p.price !== null && p.original_price <= p.price) {
      ctx.addIssue({
        code: "custom",
        path: ["original_price"],
        message: "Original price should be higher than the current price. Leave it empty if there's no discount.",
      });
    }
  });

export type ProductInput = z.infer<typeof productSchema>;

export const categorySchema = z.object({
  name: z.string().trim().min(1, { error: "Category name is required." }).max(80, { error: "Name is too long." }),
  slug: slug(100),
  description: optionalText(1000, "Description"),
  image_url: optionalUrl,
});

export const collectionSchema = z.object({
  title: z.string().trim().min(1, { error: "Title is required." }).max(120, { error: "Title is too long." }),
  slug: slug(140),
  description: optionalText(2000, "Description"),
  cover_image: optionalUrl,
  status: z.enum(["draft", "published"]),
  is_featured: z.boolean(),
  product_ids: z.array(z.uuid()).max(200, { error: "Up to 200 products per collection." }),
});

export const settingsSchema = z.object({
  site_name: z.string().trim().min(1, { error: "Site name is required." }).max(60),
  tagline: optionalText(160, "Tagline"),
  logo_url: optionalUrl,
  contact_email: z.union([
    z.literal("").transform(() => null),
    z.email({ error: "Enter a valid email address." }).trim().max(254),
  ]),
});
