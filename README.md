# Shomii

**Only Quality, Always Worth It.**

Shomii is a curated affiliate product discovery site for Malaysia (prices in RM). Visitors browse hand-picked products, read honest notes (pros, cons, specs, "why we recommend it"), and click **View Deal** to buy from the merchant. Shomii does not sell, take payments, ship, or hold stock.

Everything is managed by an administrator in a protected dashboard. There are no AI APIs and no fake data. Every product, price, spec and statistic comes from the database.

---

## Contents

1. [Tech stack](#tech-stack)
2. [Project structure](#project-structure)
3. [Supabase setup](#1-supabase-setup)
4. [Environment variables](#2-environment-variables)
5. [Create the first admin](#3-create-the-first-admin)
6. [Local development](#4-local-development)
7. [GitHub](#5-github)
8. [Deploy to Vercel](#6-deploy-to-vercel)
9. [How it works](#how-it-works)
10. [Security model](#security-model)
11. [Features](#features)
12. [What still needs external configuration](#what-still-needs-external-configuration)

---

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Server Components, Server Actions, Route Handlers, Turbopack) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4, Lucide icons, Geist + Instrument Serif via `next/font` |
| Database | Supabase PostgreSQL with Row Level Security |
| Auth | Supabase Auth (email + password) via `@supabase/ssr` |
| Images | Supabase Storage (public `media` bucket) + `next/image` (AVIF/WebP) |
| Validation | Zod |
| Hosting | Vercel |

Runtime dependencies are limited to `next`, `react`, `react-dom`, `@supabase/supabase-js`, `@supabase/ssr`, `lucide-react`, `zod` and `server-only`. Charts are plain HTML/CSS, with no chart library.

## Project structure

```
app/
  layout.tsx                 Root layout, fonts, global metadata
  globals.css                Design tokens (Tailwind v4 @theme) and shared utilities
  icon.svg                   Favicon (teal bag logo)
  robots.ts, sitemap.ts      SEO
  not-found.tsx
  (site)/                    Public website (light editorial theme)
    layout.tsx               Header, footer, setup notice
    page.tsx                 Homepage
    products/page.tsx        Discovery: search, filters, sort, pagination
    products/[slug]/page.tsx Product detail (+ JSON-LD)
    collections/…            Collections list and detail
    about, contact, affiliate-disclosure, privacy, terms
  go/[productId]/route.ts    Secure affiliate redirect + click tracking
  admin/
    layout.tsx               Dark admin theme, noindex
    login/page.tsx           Sign in (no public registration)
    (dashboard)/             Everything below requires an admin session
      page.tsx               Overview
      products/…             List, new, [id]/edit, [id]/preview
      categories/, collections/…, analytics/, messages/, subscribers/, settings/
components/
  brand/ layout/ home/ products/ collections/ forms/ ui/ admin/
lib/
  env.ts                     Public env access + config checks
  auth.ts                    Server-side admin checks
  supabase/                  server, public (cookie-free), browser, service-role, proxy clients
  data/                      Read queries (public + admin)
  actions/                   Server Actions (all mutations)
  validations/               Zod schemas
  utils/                     Formatting, slugs, storage paths, uploads, device detection
types/                       Database + domain types
supabase/
  migrations/                Schema, RLS, storage, analytics, collection functions
  seed.sql                   Optional starter categories (no products)
proxy.ts                     Next.js 16 proxy (formerly middleware): session refresh + /admin gate
```

---

## 1. Supabase setup

1. Create a project at [supabase.com](https://supabase.com) (choose the Singapore region for Malaysian visitors).
2. Apply the migrations **in filename order**.

   **Automatic (Vercel + Supabase integration, used by the live site):** every production build runs `scripts/migrate.mjs` before `next build`. It connects using `POSTGRES_URL_NON_POOLING` (or `POSTGRES_URL`), applies any migration files and `seed.sql` that haven't run yet, each in its own transaction, and records them in `shomii_private.schema_migrations`. A failed migration fails the build, so the previous deployment stays live. Local builds and preview builds skip this step; set `RUN_MIGRATIONS=1` to force it, or run `npm run db:migrate`.

   **Manually,** use either method:

   **SQL editor (no tools needed):** open *SQL Editor* in the dashboard, then paste and run each file from `supabase/migrations/`:

   ```
   20250601000000_initial_schema.sql
   20250601000100_rls_policies.sql
   20250601000200_storage.sql
   20250601000300_analytics.sql
   20250601000400_collection_functions.sql
   20250601000500_admin_allowlist.sql
   ```

   **Supabase CLI:**

   ```bash
   npx supabase login
   npx supabase link --project-ref <your-project-ref>
   npx supabase db push
   ```

3. *(Optional)* Run `supabase/seed.sql` to add five starter categories. No sample products are seeded.
4. **Storage:** the storage migration creates a public bucket called `media` (5 MB limit; JPG, PNG, WebP, AVIF and GIF only) and admin-only upload, replace and delete policies. To check it, open *Storage* in the dashboard, confirm `media` exists and is marked **Public**, and confirm four `media_admin_*` policies appear under *Policies*. No other storage setup is needed.
5. **Turn off public sign-ups.** Go to *Authentication → Sign In / Providers* and disable **Allow new users to sign up**. New accounts can't do anything without the admin role, but there is no reason to allow them.

## 2. Environment variables

Copy `.env.example` to `.env.local` and fill it in. `.env.local` is git-ignored.

| Variable | Visibility | Where to find it | Purpose |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Public (sent to browsers) | Project Settings → API | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public (sent to browsers) | Project Settings → API Keys → `anon` / publishable | Read-only public access, limited by RLS |
| `NEXT_PUBLIC_SITE_URL` | Public | Your domain | Canonical URLs, Open Graph and sitemap |
| `SUPABASE_SERVICE_ROLE_KEY` | **Private, server only** | Project Settings → API Keys → `service_role` / secret | Only used by `/go/[productId]` to insert click records |
| `POSTGRES_URL_NON_POOLING` / `POSTGRES_URL` | **Private, build only** | Added by the Vercel Supabase integration | Used by `scripts/migrate.mjs` during production builds |
| `ADMIN_EMAIL` | Private (not secret) | You choose | Email address that is granted the admin role (see section 3) |

Rules:

- Never prefix the service role key with `NEXT_PUBLIC_`. It bypasses RLS.
- `lib/supabase/admin.ts` imports `server-only`, so importing it from browser code fails the build.
- Without the service role key the site works fully, but outbound clicks are not recorded. *Admin → Settings* shows whether it is set.

## 3. Create the first admin

There is no public registration, and no credentials are stored in code.

**With automatic migrations:** set `ADMIN_EMAIL` in Vercel (Production). Each build adds that address to `public.admin_emails`, a table that can't be reached through the API. A trigger then makes the matching account an admin as soon as it exists **and its email is confirmed**. Create the account in Supabase (**Authentication → Users → Add user**, with **Auto Confirm User** ticked) and it becomes an admin immediately. There's no need to redeploy or run SQL. Also turn off **Allow new users to sign up** (Authentication → Sign In / Providers), so nobody else can register an account.

**Manually:**

1. In the Supabase dashboard, go to **Authentication → Users → Add user → Create new user**. Enter your email and a strong password, and tick **Auto Confirm User**.
2. A trigger creates a matching row in `public.profiles` with role `user`. Promote it in the **SQL Editor**:

   ```sql
   update public.profiles
      set role = 'admin', full_name = 'Your Name'
    where id = (select id from auth.users where email = 'you@example.com');
   ```

3. Sign in at `/admin/login`.

To remove admin access later, set `role = 'user'`. Only the SQL editor (or another admin) can change roles. Users cannot change their own role.

## 4. Local development

Requirements: **Node.js 20.9 or newer** (Node 22 LTS recommended) and npm.

```bash
npm install
cp .env.example .env.local     # then fill in the values
npm run dev                    # http://localhost:3000
```

Other scripts:

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # ESLint (flat config, next/core-web-vitals + TypeScript)
npm run build       # production build
npm start           # serve the production build
```

If Supabase isn't configured, the site still runs. A yellow banner explains what's missing, and the admin login page shows setup instructions.

> **Windows note:** if PowerShell blocks `npm` ("running scripts is disabled"), run `npm.cmd` instead, or use Command Prompt.

## 5. GitHub

```bash
git init            # already done if you cloned
git add .
git commit -m "Initial Shomii build"
git branch -M main
git remote add origin https://github.com/<you>/shomii.git
git push -u origin main
```

Before pushing, check that `git status` does **not** list `.env.local`. It is ignored by `.gitignore`.

## 6. Deploy to Vercel

1. In Vercel, choose **Add New → Project** and import the GitHub repository. Vercel detects Next.js automatically, so keep the default build settings.
2. Under **Environment Variables**, add all four variables from the table above for Production (and Preview if you use it). Set `NEXT_PUBLIC_SITE_URL` to your real domain, e.g. `https://shomii.my`. Mark `SUPABASE_SERVICE_ROLE_KEY` as **Sensitive**.
3. Deploy.
4. *(Optional)* Add a custom domain under **Settings → Domains**, then update `NEXT_PUBLIC_SITE_URL` and redeploy.
5. In Supabase, go to **Authentication → URL Configuration** and set **Site URL** to the same domain.

Changing a `NEXT_PUBLIC_*` variable requires a redeploy, because these values are inlined at build time.

---

## How it works

**Rendering and caching.** Public pages use a cookie-free Supabase client, so Next.js can cache them (ISR, `revalidate = 300`). Every admin mutation calls `revalidatePath("/", "layout")`, so edits appear immediately. `/products` is rendered per request because it depends on search parameters. Admin pages are always dynamic.

**Affiliate redirects (`/go/[productId]`).**

1. The route validates the ID as a UUID and loads the product with the anon key. RLS only returns published products.
2. The destination is always the `affiliate_url` stored in the database. The request can't supply a URL, so this is not an open redirect. Only `http(s)` URLs are followed.
3. Inactive or missing links redirect back to the product page. Unknown products return 404.
4. The click is recorded after the redirect is sent (`after()`), using the service role. It stores the product, a timestamp, the referrer *origin* only, and a device type. No IP address or identifier is stored.
5. Anti-inflation measures: the public API cannot insert clicks (no RLS insert policy), and the route ignores bots and link-preview crawlers, prefetches, `HEAD` requests, and repeat clicks on the same product within 30 minutes (httpOnly cookie).
6. A trigger keeps `products.click_count` in sync, which powers "Popular" sorting.

**Analytics.** SQL functions (`click_summary`, `click_trend`, `clicks_by_category`, `clicks_by_device`, `top_clicked_products`) aggregate real `product_clicks` rows in Malaysia time. They are `SECURITY INVOKER` and also raise an error for non-admins. The UI states clearly that clicks are not purchases. Sales and commissions are not shown, because they aren't known without an affiliate-network integration.

**Images.** Admins upload directly from the browser to Supabase Storage (avoiding server body limits). The browser first downscales photos larger than 2000px and re-encodes them as WebP. Storage policies only accept uploads from admin sessions, and the bucket enforces type and size limits. `next/image` serves resized AVIF/WebP, and only for your own Supabase host. *Settings → Storage cleanup* finds files no record references and deletes them after confirmation. The server re-checks the list before deleting.

## Security model

- **RLS on every table.** Public visitors can read published products, all categories, published collections, products inside published collections, and site settings. They can insert contact messages and newsletter sign-ups, and nothing else.
- **Admins** are identified by `profiles.role = 'admin'`, checked in Postgres by `public.is_admin()` (`SECURITY DEFINER`, fixed `search_path`).
- **Three layers:** `proxy.ts` redirects signed-out visitors away from `/admin/*`. The admin layout calls `getUser()` (JWT verified by Supabase) and checks the role. Every Server Action calls `getAdminClient()` before doing anything. RLS enforces the same rules again in the database.
- The **service role key** is used in one place (click inserts), on the server only.
- **Input validation** with Zod on every action, plus database `CHECK` constraints (slug format, URL scheme, lengths, price ≥ 0, published products require a price and date).
- **XSS:** user text is rendered as text, never as HTML. JSON-LD is escaped. SVG uploads are not allowed.
- **Headers:** `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`. Admin and `/go` responses are `noindex` and `no-store`.
- Login errors don't reveal whether an email exists. Non-admin accounts are signed out immediately. Post-login redirects are restricted to `/admin` paths.
- Contact and newsletter forms include a honeypot field. The newsletter gives the same response for new and existing emails.

## Features

**Public site**

- Homepage with hero, featured products, latest discoveries, popular products (by real clicks), featured collections, newsletter and footer.
- Product discovery with name search, category filter, price range, sort (newest, popular, price ascending and descending), pagination and empty states. URLs can be shared.
- Product detail with image gallery, price, original price, calculated discount, description, specifications, pros, cons, "Why we recommend it", **View Deal** (hidden when the link is inactive), related products and Product JSON-LD.
- Collections list and detail, with products in the admin-defined order.
- About, Contact (validated, stored for admin), Affiliate Disclosure, Privacy Policy and Terms pages.
- Responsive sticky navbar, mobile menu, search dialog, skeleton loaders, error and 404 pages.
- SEO: dynamic titles and descriptions, Open Graph and Twitter cards, canonical URLs, `sitemap.xml`, `robots.txt`.

**Admin dashboard** (`/admin`)

- Supabase Auth login and logout, persistent sessions, server-verified admin role.
- Overview: total, published and draft products, total clicks (today, week, month), categories, collections, most-clicked products, recent activity.
- Products: create, edit, delete, duplicate, preview (including drafts), publish, unpublish, save as draft, scheduled publish date, featured toggle, search, filter by status and category. Slugs are auto-generated and editable, with duplicate detection. Pros, cons and specs editors, main and gallery image upload with reorder, affiliate URL, merchant and active toggle.
- Categories: create, edit, delete, image, description, slug. Deletion requires reassigning products first.
- Collections: create, edit, delete, cover image, description, publish and unpublish, featured flag, pick products, remove, and reorder (saved atomically).
- Analytics: total, today, week and month clicks; daily (30 days), weekly (12 weeks) and monthly (12 months) charts; top 10 links, clicks by category and by device for 7, 30 or 90 days or all time.
- Messages inbox (new, read, archived, delete, reply by email) and newsletter subscribers.
- Settings: site name, tagline, contact email, optional logo upload, configuration status checks, unused-image cleanup.
- Toast notifications, confirmation dialogs for destructive actions, inline validation errors.

## What still needs external configuration

| Item | What to do |
| --- | --- |
| Supabase project, migrations, storage bucket | Sections 1–2 above |
| First admin account | Section 3 |
| `SUPABASE_SERVICE_ROLE_KEY` on the server | Required for click tracking |
| Production domain and `NEXT_PUBLIC_SITE_URL` | Required for correct canonical, Open Graph and sitemap URLs |
| Product content | Add real products, images and affiliate links in the admin |
| Email notifications (optional) | Not included, to avoid paid services. Messages and sign-ups are stored in the database and shown in the admin. To get email alerts, add a provider (e.g. Resend or Postmark) in `lib/actions/public.ts` after the successful insert, or use a Supabase Database Webhook on `contact_messages`. |
| Sending newsletters (optional) | Subscribers are collected only. Export them from Supabase (Table Editor → `newsletter_subscribers` → Export CSV) into your email tool. |
| Sales and commission data (optional) | Not tracked. Shomii only knows outbound clicks. Conversions live in your affiliate network dashboards. |
| Bahasa Malaysia | UI copy is English. Pages use the App Router and `lang` on `<html>`, so a `[locale]` segment can be added later. |

## Design notes

- **Public site:** "liquid glass". It is **dark by default**, and visitors can switch to light mode with the sun/moon button in the header. The choice is saved in `localStorage` (`shomii-theme`) and applied before first paint by a small inline script in `app/layout.tsx`, so there's no flash. Colours are CSS variables in `app/globals.css` (`--sh-*`) exposed as Tailwind tokens (`bg-canvas`, `text-ink`, `border-line`, ...), so both themes share the same markup. Surfaces use the `glass` / `glass-strong` utilities (translucent gradient, backdrop blur, inner highlight) over a fixed background of soft teal and indigo lights (`.sh-backdrop`). Product photos sit on a light tile (`glass-tile`) because they are usually shot on white. The accent is the logo teal (`#2CC0CB`). Users who ask for reduced motion or reduced transparency get static, solid surfaces.
- **Admin:** a dark dashboard inspired by the provided reference. It uses card-based stats, a highlighted primary metric, a pill-style navigation state and rounded panels, in the same teal accent.
- The logo and favicon are inline SVG versions of the teal bag with a white dollar sign.
