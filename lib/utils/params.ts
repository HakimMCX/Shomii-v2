export type SearchParams = Record<string, string | string[] | undefined>;

export function firstParam(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

/** Parses a non-negative price filter; ignores anything invalid. */
export function priceParam(value: string | string[] | undefined): number | undefined {
  const raw = firstParam(value);
  if (!raw) return undefined;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 && n < 100_000_000 ? n : undefined;
}

export function pageParam(value: string | string[] | undefined): number {
  const n = Number.parseInt(firstParam(value), 10);
  return Number.isFinite(n) && n > 0 && n < 10_000 ? n : 1;
}
