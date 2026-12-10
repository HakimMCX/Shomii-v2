export type DeviceType = "mobile" | "tablet" | "desktop" | "unknown";

const BOT_PATTERN =
  /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|discord|embedly|quora link|pinterest|vkshare|w3c_validator|curl|wget|python-requests|axios|node-fetch|headless|lighthouse|pagespeed/i;

/** Link-preview crawlers and scripts should not count as affiliate clicks. */
export function isLikelyBot(userAgent: string | null): boolean {
  if (!userAgent) return true;
  return BOT_PATTERN.test(userAgent);
}

export function detectDevice(userAgent: string | null): DeviceType {
  if (!userAgent) return "unknown";
  if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/i.test(userAgent)) return "tablet";
  if (/mobi|iphone|ipod|android|blackberry|opera mini|iemobile/i.test(userAgent)) return "mobile";
  if (/windows|macintosh|linux|cros/i.test(userAgent)) return "desktop";
  return "unknown";
}

/** Keeps only the origin of the referrer (no paths or query strings). */
export function sanitiseReferrer(referrer: string | null): string | null {
  if (!referrer) return null;
  try {
    const url = new URL(referrer);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.origin.slice(0, 500);
  } catch {
    return null;
  }
}
