import type { Metadata } from "next";
import { Mail, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/admin/ui";
import { ConfirmAction } from "@/components/admin/ConfirmAction";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { listSubscribers } from "@/lib/data/admin";
import { deleteSubscriber } from "@/lib/actions/settings";
import { formatDate, formatNumber } from "@/lib/utils/format";
import { pageParam, type SearchParams } from "@/lib/utils/params";

export const metadata: Metadata = { title: "Subscribers" };

export default async function SubscribersPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const page = pageParam((await searchParams).page);
  const { items, total, pageCount } = await listSubscribers(page);

  return (
    <>
      <PageHeader
        title="Newsletter subscribers"
        description={`${formatNumber(total)} ${total === 1 ? "person has" : "people have"} signed up. Shomii stores sign-ups only; no emails are sent automatically.`}
      />
      {items.length === 0 ? (
        <EmptyState tone="dark" icon={Mail} title="No subscribers yet" description="Sign-ups from the homepage newsletter form will appear here." />
      ) : (
        <div className="a-card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b border-night-line text-left text-xs text-night-muted">
              <tr>
                <th scope="col" className="px-5 py-3 font-medium">Email</th>
                <th scope="col" className="px-5 py-3 font-medium">Signed up</th>
                <th scope="col" className="px-5 py-3 text-right font-medium">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-night-line">
              {items.map((s) => (
                <tr key={s.id} className="hover:bg-night-raised/50">
                  <td className="px-5 py-3 break-all">{s.email}</td>
                  <td className="px-5 py-3 whitespace-nowrap text-night-muted">{formatDate(s.created_at)}</td>
                  <td className="px-5 py-3 text-right">
                    <ConfirmAction
                      action={deleteSubscriber}
                      fields={{ id: s.id }}
                      tone="danger"
                      title="Remove this subscriber?"
                      description={s.email}
                      confirmLabel="Remove"
                      triggerClassName="a-btn-ghost p-2 hover:text-red-300"
                      triggerLabel={`Remove ${s.email}`}
                      trigger={<Trash2 className="h-4 w-4" aria-hidden />}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="mt-6">
        <Pagination page={page} pageCount={pageCount} tone="dark" hrefFor={(p) => (p > 1 ? `/admin/subscribers?page=${p}` : "/admin/subscribers")} />
      </div>
    </>
  );
}
