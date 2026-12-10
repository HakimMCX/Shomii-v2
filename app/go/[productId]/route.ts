import { after, NextResponse, type NextRequest } from "next/server";
import { createPublicClient } from "@/lib/supabase/public";
import { createServiceClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/env";
import { detectDevice, isLikelyBot, sanitiseReferrer } from "@/lib/utils/device";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DEDUPE_SECONDS = 30 * 60;

type Ctx = { params: Promise<{ productId: string }> };

const NO_STORE = { "Cache-Control": "private, no-store, max-age=0", "X-Robots-Tag": "noindex, nofollow" };

function notFound() {
  return new NextResponse("Deal not found.", { status: 404, headers: NO_STORE });
}

/**
 * Looks up the destination for a product. The URL always comes from the
 * database, never from the request, so this cannot be used as an open redirect.
 */
async function resolve(productId: string) {
  if (!UUID.test(productId) || !isSupabaseConfigured()) return null;
  const { data, error } = await createPublicClient()
    .from("products")
    .select("id, slug, affiliate_url, affiliate_status")
    .eq("id", productId)
    .eq("status", "published")
    .lte("published_at", new Date().toISOString())
    .maybeSingle();
  if (error) {
    console.error("[go] product lookup failed:", error.message);
    return null;
  }
  if (!data) return null;

  let destination: URL | null = null;
  if (data.affiliate_status === "active" && data.affiliate_url) {
    try {
      const url = new URL(data.affiliate_url);
      if (url.protocol === "https:" || url.protocol === "http:") destination = url;
    } catch {
      destination = null;
    }
  }
  return { id: data.id, slug: data.slug, destination };
}

async function handle(request: NextRequest, ctx: Ctx, track: boolean) {
  const { productId } = await ctx.params;
  const product = await resolve(productId);
  if (!product) return notFound();

  // Inactive or missing link: send the visitor back to the product page.
  if (!product.destination) {
    return NextResponse.redirect(new URL(`/products/${product.slug}`, request.url), { status: 302, headers: NO_STORE });
  }

  const response = NextResponse.redirect(product.destination, { status: 302, headers: NO_STORE });

  const userAgent = request.headers.get("user-agent");
  const cookieName = `sh_go_${product.id.slice(0, 8)}`;
  const alreadyCounted = request.cookies.has(cookieName);
  const isPrefetch =
    request.headers.get("purpose") === "prefetch" || request.headers.get("sec-purpose")?.includes("prefetch");

  if (track && !alreadyCounted && !isPrefetch && !isLikelyBot(userAgent)) {
    // Count each visitor at most once per product per 30 minutes.
    response.cookies.set(cookieName, "1", {
      maxAge: DEDUPE_SECONDS,
      httpOnly: true,
      sameSite: "lax",
      secure: request.nextUrl.protocol === "https:",
      path: "/go",
    });

    const row = {
      product_id: product.id,
      referrer: sanitiseReferrer(request.headers.get("referer")),
      device_type: detectDevice(userAgent),
    };

    // Record after the redirect is sent, so tracking never slows the visitor down.
    after(async () => {
      const admin = createServiceClient();
      if (!admin) {
        console.warn("[go] SUPABASE_SERVICE_ROLE_KEY is not set; click not recorded.");
        return;
      }
      const { error } = await admin.from("product_clicks").insert(row);
      if (error) console.error("[go] click insert failed:", error.message);
    });
  }

  return response;
}

export async function GET(request: NextRequest, ctx: Ctx) {
  return handle(request, ctx, true);
}

/** HEAD requests (link checkers, previews) redirect but are never counted. */
export async function HEAD(request: NextRequest, ctx: Ctx) {
  return handle(request, ctx, false);
}
