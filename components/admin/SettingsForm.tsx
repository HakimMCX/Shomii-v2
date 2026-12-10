"use client";

import { useState, useTransition } from "react";
import { Loader2, Save } from "lucide-react";
import { saveSettings } from "@/lib/actions/settings";
import { useToast } from "@/components/admin/Toast";
import { Field, Section } from "@/components/admin/FormBits";
import { ImageField } from "@/components/admin/ImageFields";
import type { SiteSettings } from "@/types";

export function SettingsForm({ settings }: { settings: SiteSettings | null }) {
  const toast = useToast();
  const [pending, startTransition] = useTransition();
  const [errors, setErrors] = useState<Record<string, string[] | undefined>>({});

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await saveSettings(fd);
      if (res.ok) {
        setErrors({});
        toast.success(res.message ?? "Saved.");
      } else {
        setErrors(res.fieldErrors ?? {});
        toast.error(res.error);
      }
    });
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <Section title="Site details" description="Used in the footer, contact page and metadata.">
        <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_200px]">
          <div className="space-y-5">
            <Field label="Site name" htmlFor="site_name" errors={errors.site_name} required>
              <input id="site_name" name="site_name" maxLength={60} defaultValue={settings?.site_name ?? "Shomii"} className="a-input" />
            </Field>
            <Field label="Tagline" htmlFor="tagline" errors={errors.tagline}>
              <input id="tagline" name="tagline" maxLength={160} defaultValue={settings?.tagline ?? ""} className="a-input" />
            </Field>
            <Field
              label="Public contact email"
              htmlFor="contact_email"
              errors={errors.contact_email}
              hint="Shown on the contact page. Contact form messages are stored in Admin > Messages."
            >
              <input id="contact_email" name="contact_email" type="email" defaultValue={settings?.contact_email ?? ""} className="a-input" />
            </Field>
          </div>
          <ImageField
            name="logo_url"
            label="Logo image (optional)"
            folder="site"
            defaultValue={settings?.logo_url}
            aspect="aspect-[3/1]"
            hint="Replaces the built-in bag logo in the site header and footer. A wide PNG or WebP with a transparent background works best."
          />
        </div>
        <div className="flex justify-end">
          <button type="submit" className="a-btn-primary" disabled={pending}>
            {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Save className="h-4 w-4" aria-hidden />}
            Save settings
          </button>
        </div>
      </Section>
    </form>
  );
}
