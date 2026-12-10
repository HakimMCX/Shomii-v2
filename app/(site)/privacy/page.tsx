import type { Metadata } from "next";
import Link from "next/link";
import { ProsePage } from "@/components/layout/ProsePage";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What information Shomii collects, why, and how it is stored.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <ProsePage
      eyebrow="Legal"
      title="Privacy Policy"
      intro="We collect as little as we can. This page explains exactly what that is."
    >
      <h2>Browsing the site</h2>
      <p>
        You can browse Shomii without an account. We don&apos;t use advertising trackers. Our hosting providers may keep
        standard server logs (such as IP address and browser type) for security and reliability.
      </p>

      <h2>When you click &ldquo;View Deal&rdquo;</h2>
      <p>To understand which products are useful, we record each outbound click with:</p>
      <ul>
        <li>which product was clicked and when,</li>
        <li>the website you came from (domain only), and</li>
        <li>a general device type (mobile, tablet or desktop).</li>
      </ul>
      <p>
        We don&apos;t store your IP address or any identifier with these records. A small cookie (kept for 30 minutes)
        stops repeated clicks on the same product from being counted more than once. After you leave Shomii, the
        merchant&apos;s own privacy policy applies.
      </p>

      <h2>Contact form and newsletter</h2>
      <p>
        If you send a message, we store your name, email address, subject and message so we can reply. If you join the
        newsletter, we store your email address. We don&apos;t sell or share this information. To have it deleted,{" "}
        <Link href="/contact">contact us</Link>.
      </p>

      <h2>Where data is stored</h2>
      <p>
        Data is stored with our database provider, Supabase, and the site is hosted on Vercel. Both act as service
        providers on our behalf.
      </p>

      <h2>Changes</h2>
      <p>If this policy changes, we will update this page.</p>
    </ProsePage>
  );
}
