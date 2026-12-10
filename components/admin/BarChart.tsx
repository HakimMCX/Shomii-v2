import { formatNumber } from "@/lib/utils/format";

/**
 * Lightweight vertical bar chart (pure HTML/CSS, no chart library).
 * Includes a visually hidden table so screen readers get the same data.
 */
export function BarChart({
  data,
  label,
  height = 180,
}: {
  data: { label: string; shortLabel?: string; value: number }[];
  label: string;
  height?: number;
}) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const total = data.reduce((s, d) => s + d.value, 0);
  const step = Math.ceil(data.length / 8);

  return (
    <figure>
      <div className="relative" style={{ height }} aria-hidden>
        <div className="absolute inset-0 flex flex-col justify-between">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="border-t border-dashed border-night-line/70" />
          ))}
        </div>
        <div className="relative flex h-full items-end gap-[3px] sm:gap-1.5">
          {data.map((d, i) => (
            <div key={i} className="group relative flex h-full flex-1 items-end">
              <div
                className="w-full rounded-t-md bg-gradient-to-t from-brand/40 to-brand transition-opacity group-hover:opacity-80"
                style={{ height: `${d.value === 0 ? 2 : Math.max(4, (d.value / max) * 100)}%`, opacity: d.value === 0 ? 0.25 : 1 }}
              />
              <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 rounded-lg border border-night-line bg-night-raised px-2 py-1 text-[11px] whitespace-nowrap shadow-lg group-hover:block">
                {d.label}: <span className="font-semibold">{formatNumber(d.value)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-2 flex gap-[3px] text-[10px] text-night-muted sm:gap-1.5" aria-hidden>
        {data.map((d, i) => (
          <div key={i} className="flex-1 truncate text-center">
            {i % step === 0 ? (d.shortLabel ?? d.label) : ""}
          </div>
        ))}
      </div>
      <figcaption className="sr-only">
        {label}. Total {total}.
        <table>
          <tbody>
            {data.map((d, i) => (
              <tr key={i}>
                <th>{d.label}</th>
                <td>{d.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </figcaption>
    </figure>
  );
}

/** Horizontal bars for ranked lists (e.g. clicks by category). */
export function RankBars({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <ul className="space-y-3">
      {data.map((d, i) => (
        <li key={i}>
          <div className="mb-1 flex justify-between gap-3 text-sm">
            <span className="truncate">{d.label}</span>
            <span className="shrink-0 tabular-nums text-night-muted">{formatNumber(d.value)}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-night-raised">
            <div className="h-full rounded-full bg-brand" style={{ width: `${(d.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
