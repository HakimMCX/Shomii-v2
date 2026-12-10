import type { Metadata } from "next";
import Link from "next/link";
import { Archive, Inbox, Mail, MailOpen, Trash2 } from "lucide-react";
import { PageHeader, StatusBadge } from "@/components/admin/ui";
import { ConfirmAction } from "@/components/admin/ConfirmAction";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { listMessages } from "@/lib/data/admin";
import { deleteMessage, setMessageStatus } from "@/lib/actions/settings";
import { formatDate } from "@/lib/utils/format";
import { firstParam, pageParam, type SearchParams } from "@/lib/utils/params";
import { cn } from "@/lib/utils/cn";

export const metadata: Metadata = { title: "Messages" };

const TABS = [
  { value: "", label: "Inbox" },
  { value: "new", label: "New" },
  { value: "read", label: "Read" },
  { value: "archived", label: "Archived" },
];

export default async function MessagesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const status = firstParam(sp.status);
  const page = pageParam(sp.page);
  const { items, total, pageCount } = await listMessages(status, page);

  return (
    <>
      <PageHeader title="Messages" description="Submissions from the contact form." />

      <nav aria-label="Message filters" className="mb-4 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Link
            key={t.value}
            href={t.value ? `/admin/messages?status=${t.value}` : "/admin/messages"}
            aria-current={t.value === status ? "page" : undefined}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-sm transition-colors",
              t.value === status ? "bg-brand text-night" : "bg-night-panel text-night-muted ring-1 ring-night-line hover:text-night-text",
            )}
          >
            {t.label}
          </Link>
        ))}
        <span className="ml-auto self-center text-xs text-night-muted">{total} total</span>
      </nav>

      {items.length === 0 ? (
        <EmptyState tone="dark" icon={Inbox} title="No messages here" description="Messages sent through the contact page will appear here." />
      ) : (
        <ul className="space-y-3">
          {items.map((m) => (
            <li key={m.id} className={cn("a-card p-5", m.status === "new" && "ring-1 ring-brand/40")}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="truncate font-medium">{m.subject}</h2>
                    <StatusBadge status={m.status} />
                  </div>
                  <p className="mt-0.5 text-xs text-night-muted">
                    {m.name} ·{" "}
                    <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`} className="text-brand hover:underline">
                      {m.email}
                    </a>{" "}
                    · {formatDate(m.created_at, { hour: "numeric", minute: "2-digit" })}
                  </p>
                </div>
                <div className="flex items-center gap-0.5">
                  <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`} className="a-btn-ghost p-2" aria-label={`Reply to ${m.name} by email`} title="Reply by email">
                    <Mail className="h-4 w-4" aria-hidden />
                  </a>
                  {m.status !== "read" && (
                    <ConfirmAction action={setMessageStatus} fields={{ id: m.id, status: "read" }} skipConfirm title="" triggerClassName="a-btn-ghost p-2" triggerLabel="Mark as read" trigger={<MailOpen className="h-4 w-4" aria-hidden />} />
                  )}
                  {m.status !== "archived" && (
                    <ConfirmAction action={setMessageStatus} fields={{ id: m.id, status: "archived" }} skipConfirm title="" triggerClassName="a-btn-ghost p-2" triggerLabel="Archive" trigger={<Archive className="h-4 w-4" aria-hidden />} />
                  )}
                  <ConfirmAction
                    action={deleteMessage}
                    fields={{ id: m.id }}
                    tone="danger"
                    title="Delete this message?"
                    description="It will be permanently removed."
                    confirmLabel="Delete"
                    triggerClassName="a-btn-ghost p-2 hover:text-red-300"
                    triggerLabel="Delete message"
                    trigger={<Trash2 className="h-4 w-4" aria-hidden />}
                  />
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-night-text/90">{m.message}</p>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-6">
        <Pagination
          page={page}
          pageCount={pageCount}
          tone="dark"
          hrefFor={(p) => `/admin/messages?${new URLSearchParams({ ...(status ? { status } : {}), ...(p > 1 ? { page: String(p) } : {}) })}`}
        />
      </div>
    </>
  );
}
