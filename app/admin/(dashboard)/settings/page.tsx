import type { Metadata } from "next";
import { CheckCircle2, XCircle } from "lucide-react";
import { PageHeader } from "@/components/admin/ui";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { StorageCleanup } from "@/components/admin/StorageCleanup";
import { getAdminSettings } from "@/lib/data/admin";
import { getSiteUrl } from "@/lib/env";

export const metadata: Metadata = { title: "Settings" };

function Check({ ok, label, detail }: { ok: boolean; label: string; detail: string }) {
  return (
    <li className="flex items-start gap-3 py-3">
      {ok ? (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-label="Configured" />
      ) : (
        <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-label="Not configured" />
      )}
      <div>
        <p className="text-sm">{label}</p>
        <p className="text-xs text-night-muted">{detail}</p>
      </div>
    </li>
  );
}

export default async function SettingsPage() {
  const settings = await getAdminSettings();
  const serviceKey = Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
  const siteUrl = Boolean(process.env.NEXT_PUBLIC_SITE_URL);

  return (
    <>
      <PageHeader title="Settings" description="Site details, configuration status and storage maintenance." />
      <div className="space-y-6">
        <SettingsForm settings={settings} />

        <section className="a-card p-5 sm:p-6">
          <h2 className="text-sm font-semibold">Configuration status</h2>
          <p className="mt-0.5 text-xs text-night-muted">Checked on the server. Secret values are never shown.</p>
          <ul className="mt-3 divide-y divide-night-line">
            <Check ok label="Supabase connection" detail="URL and anon key are set, and you are signed in as an admin." />
            <Check
              ok={serviceKey}
              label="Click tracking (SUPABASE_SERVICE_ROLE_KEY)"
              detail={serviceKey ? "Outbound clicks are being recorded." : "Not set. Redirects work, but clicks are not recorded. Add it to your server environment."}
            />
            <Check
              ok={siteUrl}
              label="Site URL (NEXT_PUBLIC_SITE_URL)"
              detail={siteUrl ? `Canonical URLs use ${getSiteUrl()}.` : `Not set. Falling back to ${getSiteUrl()}. Set it to your production domain for correct SEO links.`}
            />
            <Check
              ok={false}
              label="Email notifications"
              detail="Not built in. Contact messages and newsletter sign-ups are stored in the database and shown here in the admin. See README > Optional integrations."
            />
          </ul>
        </section>

        <StorageCleanup />
      </div>
    </>
  );
}
