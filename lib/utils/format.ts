const CURRENCY_SYMBOLS: Record<string, string> = { MYR: "RM", USD: "US$", SGD: "S$" };

/** Formats a price as "RM 1,299.00". Returns null when the price is unknown. */
export function formatPrice(value: number | null | undefined, currency = "MYR"): string | null {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return null;
  const symbol = CURRENCY_SYMBOLS[currency] ?? currency;
  const amount = new Intl.NumberFormat("en-MY", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value));
  return `${symbol} ${amount}`;
}

/**
 * Whole-number discount percentage, only when both prices are valid and the
 * original price is actually higher. Never invents a discount.
 */
export function discountPercent(price: number | null, original: number | null): number | null {
  if (price === null || original === null) return null;
  const p = Number(price);
  const o = Number(original);
  if (!Number.isFinite(p) || !Number.isFinite(o) || o <= 0 || p < 0 || p >= o) return null;
  const pct = Math.round(((o - p) / o) * 100);
  return pct >= 1 ? pct : null;
}

export function formatDate(iso: string | null | undefined, opts?: Intl.DateTimeFormatOptions): string {
  if (!iso) return "-";
  return new Intl.DateTimeFormat("en-MY", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kuala_Lumpur",
    ...opts,
  }).format(new Date(iso));
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat("en-MY").format(n);
}

/** Converts an ISO timestamp to a value for <input type="datetime-local"> in Malaysia time. */
export function toDateTimeLocal(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  // Malaysia is UTC+8 all year (no daylight saving).
  const local = new Date(d.getTime() + 8 * 60 * 60 * 1000);
  return local.toISOString().slice(0, 16);
}

/** Parses a datetime-local value entered in Malaysia time into an ISO string. */
export function fromDateTimeLocal(value: string | null | undefined): string | null {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
  if (!match) return null;
  const [, y, m, d, h, min] = match.map(Number);
  const utc = Date.UTC(y, m - 1, d, h - 8, min);
  return Number.isNaN(utc) ? null : new Date(utc).toISOString();
}
