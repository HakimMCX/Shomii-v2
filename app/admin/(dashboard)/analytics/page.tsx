import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, CalendarRange, Info, MousePointerClick, Sun } from "lucide-react";
import { Card, PageHeader, StatCard, StatusBadge } from "@/components/admin/ui";
import { BarChart, RankBars } from "@/components/admin/BarChart";
import { AppImage } from "@/components/ui/AppImage";
import { EmptyState } from "@/components/ui/EmptyState";
import { getAnalyticsData, type AnalyticsRange } from "@/lib/data/admin";
import { formatNumber } from "@/lib/utils/format";
import { firstParam, type SearchParams } from "@/lib/utils/params";
import { cn } from "@/lib/utils/cn";

export const metadata: Metadata = { title: "Analytics" };

const RANGES: { value: AnalyticsRange; label: string }[] = [
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
  { value: "90d", label: "90 days" },
  { value: "all", label: "All time" },
];

// Buckets are calendar dates (YYYY-MM-DD) in Malaysia time; format without shifting time zones.
const fmt = (iso: string, opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-MY", { ...opts, timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));

export default async function AnalyticsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const raw = firstParam((await searchParams).range) as AnalyticsRange;
  const range: AnalyticsRange = RANGES.some((r) => r.value === raw) ? raw : "30d";
  const data = await getAnalyticsData(range);
  const rangeLabel = RANGES.find((r) => r.value === range)?.label.toLowerCase();

  return (
    <>
      <PageHeader title="Analytics" description="Outbound affiliate clicks recorded by Shomii's /go redirect." />

      <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-night-line bg-night-panel px-4 py-3 text-xs text-night-muted">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden />
        <p>
          A click means a visitor left Shomii for a merchant. It is not a purchase. Sales and commissions are only
          available in your affiliate network dashboards. Bots, link previews and repeat clicks within 30 minutes are
          not counted.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total outbound clicks" value={data.summary.total} icon={MousePointerClick} highlight />
        <StatCard label="Clicks today" value={data.summary.today} icon={Sun} />
        <StatCard label="Clicks this week" value={data.summary.week} hint="Since Monday" icon={CalendarDays} />
        <StatCard label="Clicks this month" value={data.summary.month} icon={CalendarRange} />
      </div>

      {data.summary.total === 0 ? (
        <div className="mt-6">
          <EmptyState
            tone="dark"
            icon={MousePointerClick}
            title="No clicks recorded yet"
            description="Charts will appear once visitors start using View Deal buttons. If you expected clicks, check that SUPABASE_SERVICE_ROLE_KEY is set on the server."
          />
        </div>
      ) : (
        <>
          <Card className="mt-6" title="Daily clicks" description="Last 30 days">
            <BarChart
              label="Daily clicks, last 30 days"
              data={data.daily.map((d) => ({
                label: fmt(d.bucket, { day: "numeric", month: "short" }),
                shortLabel: fmt(d.bucket, { day: "numeric" }),
                value: d.clicks,
              }))}
            />
          </Card>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <Card title="Weekly clicks" description="Last 12 weeks (weeks start Monday)">
              <BarChart
                label="Weekly clicks, last 12 weeks"
                height={150}
                data={data.weekly.map((d) => ({ label: `Week of ${fmt(d.bucket, { day: "numeric", month: "short" })}`, shortLabel: fmt(d.bucket, { day: "numeric", month: "short" }), value: d.clicks }))}
              />
            </Card>
            <Card title="Monthly clicks" description="Last 12 months">
              <BarChart
                label="Monthly clicks, last 12 months"
                height={150}
                data={data.monthly.map((d) => ({ label: fmt(d.bucket, { month: "long", year: "numeric" }), shortLabel: fmt(d.bucket, { month: "short" }), value: d.clicks }))}
              />
            </Card>
          </div>

          <nav aria-label="Time range" className="mt-8 mb-4 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-sm text-night-muted">Breakdowns for:</span>
            {RANGES.map((r) => (
              <Link
                key={r.value}
                href={`/admin/analytics?range=${r.value}`}
                aria-current={r.value === range ? "page" : undefined}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-sm transition-colors",
                  r.value === range ? "bg-brand text-night" : "bg-night-panel text-night-muted ring-1 ring-night-line hover:text-night-text",
                )}
              >
                {r.label}
              </Link>
            ))}
          </nav>

          <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <Card title="Most-clicked affiliate links" description={`Top 10, ${rangeLabel}`} bodyClassName="p-0">
              {data.top.length === 0 ? (
                <p className="p-5 text-sm text-night-muted">No clicks in this period.</p>
              ) : (
                <ol className="divide-y divide-night-line">
                  {data.top.map((p, i) => (
                    <li key={p.product_id} className="flex items-center gap-3 px-5 py-3">
                      <span className="w-5 text-xs text-night-muted tabular-nums">{i + 1}</span>
                      <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-night-raised">
                        <AppImage src={p.main_image} alt="" fill sizes="40px" className="object-contain p-1" fallbackClassName="bg-night-raised text-night-muted" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <Link href={`/admin/products/${p.product_id}/edit`} className="block truncate text-sm hover:text-brand">
                          {p.name}
                        </Link>
                        {p.merchant_name && <p className="truncate text-xs text-night-muted">{p.merchant_name}</p>}
                      </div>
                      <StatusBadge status={p.affiliate_status} />
                      <span className="w-14 text-right text-sm font-semibold tabular-nums">{formatNumber(p.clicks)}</span>
                    </li>
                  ))}
                </ol>
              )}
            </Card>

            <div className="space-y-6">
              <Card title="Clicks by category" description={rangeLabel}>
                {data.byCategory.length ? <RankBars data={data.byCategory} /> : <p className="text-sm text-night-muted">No clicks in this period.</p>}
              </Card>
              <Card title="Clicks by device" description={rangeLabel}>
                {data.devices.length ? (
                  <RankBars data={data.devices.map((d) => ({ ...d, label: d.label.charAt(0).toUpperCase() + d.label.slice(1) }))} />
                ) : (
                  <p className="text-sm text-night-muted">No clicks in this period.</p>
                )}
              </Card>
            </div>
          </div>
        </>
      )}
    </>
  );
}
