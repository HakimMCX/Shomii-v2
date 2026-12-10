import type { Metadata } from "next";
import { Mail, MessageSquareText } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { ContactForm } from "@/components/forms/ContactForm";
import { getSiteSettings } from "@/lib/data/site";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Shomii about a product, a partnership, or anything else.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const settings = await getSiteSettings();

  return (
    <Container className="pt-12 sm:pt-16">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
        <div>
          <p className="mb-2 text-xs font-semibold tracking-[0.16em] text-brand-strong uppercase">Contact</p>
          <h1 className="text-4xl font-semibold tracking-[-0.04em] text-ink sm:text-5xl">Say hello</h1>
          <p className="mt-4 text-[15px] leading-relaxed text-muted">
            Spotted a wrong price, want to suggest a product, or interested in working together? Send us a message.
          </p>

          <ul className="mt-10 space-y-5 text-sm">
            <li className="flex gap-3">
              <MessageSquareText className="mt-0.5 h-5 w-5 shrink-0 text-brand-strong" aria-hidden />
              <span className="text-neutral-700">
                Messages go straight to the Shomii team&apos;s inbox. We usually reply within a few working days.
              </span>
            </li>
            {settings.contact_email && (
              <li className="flex gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-brand-strong" aria-hidden />
                <a href={`mailto:${settings.contact_email}`} className="text-neutral-700 underline-offset-2 hover:underline">
                  {settings.contact_email}
                </a>
              </li>
            )}
          </ul>
        </div>

        <div className="rounded-[1.75rem] border border-line bg-surface p-6 sm:p-8">
          <ContactForm />
        </div>
      </div>
    </Container>
  );
}
