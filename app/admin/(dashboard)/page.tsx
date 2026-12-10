import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, FileText, FolderTree, Layers, MousePointerClick, Package, Plus, Send } from "lucide-react";
import { Card, PageHeader, StatCard, StatusBadge } from "@/components/admin/ui";
import { AppImage } from "@/components/ui/AppImage";
import { EmptyState } from "@/components/ui/EmptyState";
import { getDashboardData } from "@/lib/data/admin";
import { formatDate, formatNumber } from "@/lib/utils/format";

export const metadata: Metadata = { title: "Overview" };

export default async function AdminOverviewPage() {
  const { counts, clicks, topProducts, recent } = await getDashboardData();

  return (
    <>
      <PageHeader
        title="Overview"
        description="A summary of your catalogue and outbound affiliate clicks."
        actions={
          <Link href="/admin/products/new" className="a-btn-primary">
            <Plus className="h-4 w-4" aria-hidden /> New product
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total affiliate clicks" value={clicks.total} hint={`${formatNumber(clicks.today)} today`} icon={MousePointerClick} highlight />
        <StatCard label="Total products" value={counts.total} hint={`${counts.published} published · ${counts.drafts} drafts`} icon={Package} />
        <StatCard label="Categories" value={counts.categories} icon={FolderTree} />
        <StatCard label="Collections" value={counts.collections} icon={Layers} />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Published products" value={counts.published} icon={Send} />
        <StatCard label="Draft products" value={counts.drafts} icon={FileText} />
        <StatCard label="Clicks this week" value={clicks.week} icon={CalendarDays} />
        <StatCard label="Clicks this month" value={clicks.month} icon={CalendarDays} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card
          title="Most-clicked products"
          description="All-time outbound clicks. These are clicks, not confirmed sales."
          action={
            <Link href="/admin/analytics" className="text-xs text-brand hover:underline">
              Analytics
            </Link>
          }
          bodyClassName="p-0"
        >
          {topProducts.length === 0 ? (
            <div className="p-5">
              <EmptyState tone="dark" icon={MousePointerClick} title="No clicks recorded yet" description="Clicks appear here once visitors use a View Deal button." />
            </div>
          ) : (
            <ol className="divide-y divide-night-line">
              {topProducts.map((p, i) => (
                <li key={p.id} className="flex items-center gap-3 px-5 py-3">
                  <span className="w-5 text-xs text-night-muted tabular-nums">{i + 1}</span>
                  <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-night-raised">
                    <AppImage src={p.main_image} alt="" fill sizes="40px" className="object-contain p-1" fallbackClassName="bg-night-raised text-night-muted" />
                  </span>
                  <Link href={`/admin/products/${p.id}/edit`} className="min-w-0 flex-1 truncate text-sm hover:text-brand">
                    {p.name}
                  </Link>
                  <StatusBadge status={p.affiliate_status} />
                  <span className="w-16 text-right text-sm font-semibold tabular-nums">{formatNumber(p.click_count)}</span>
                </li>
              ))}
            </ol>
          )}
        </Card>

        <Card title="Recent product activity" description="Most recently edited products." bodyClassName="p-0">
          {recent.length === 0 ? (
            <div className="p-5">
              <EmptyState
                tone="dark"
                icon={Package}
                title="No products yet"
                description="Add your first product to get started."
                action={
                  <Link href="/admin/products/new" className="a-btn-primary">
                    <Plus className="h-4 w-4" aria-hidden /> New product
                  </Link>
                }
              />
            </div>
          ) : (
            <ul className="divide-y divide-night-line">
              {recent.map((p) => (
                <li key={p.id} className="flex items-center gap-3 px-5 py-3">
                  <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-night-raised">
                    <AppImage src={p.main_image} alt="" fill sizes="40px" className="object-contain p-1" fallbackClassName="bg-night-raised text-night-muted" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <Link href={`/admin/products/${p.id}/edit`} className="block truncate text-sm hover:text-brand">
                      {p.name}
                    </Link>
                    <p className="text-xs text-night-muted">
                      {p.created_at === p.updated_at ? "Created" : "Updated"} {formatDate(p.updated_at, { hour: "numeric", minute: "2-digit" })}
                    </p>
                  </div>
                  <StatusBadge status={p.status} />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
