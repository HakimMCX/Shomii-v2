import type { Metadata } from "next";
import Link from "next/link";
import { ProsePage } from "@/components/layout/ProsePage";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "The terms that apply when you use Shomii.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <ProsePage eyebrow="Legal" title="Terms of Use" intro="By using Shomii you agree to these terms.">
      <h2>What Shomii is</h2>
      <p>
        Shomii is a product discovery website. We describe and link to products sold by other businesses. We do not sell
        products, process payments, handle delivery or manage stock.
      </p>

      <h2>Accuracy of information</h2>
      <p>
        We try to keep prices, specifications and availability accurate, but they are set by merchants and can change at
        any time. Always confirm the details on the merchant&apos;s website before buying.
      </p>

      <h2>Purchases</h2>
      <p>
        Any purchase you make is a contract between you and the merchant. Questions about orders, refunds, warranties or
        delivery should go to the merchant.
      </p>

      <h2>Affiliate links</h2>
      <p>
        Some links earn us a commission. See our <Link href="/affiliate-disclosure">Affiliate Disclosure</Link> for
        details.
      </p>

      <h2>Content</h2>
      <p>
        Text and design on Shomii belong to Shomii unless stated otherwise. Product names, images and trademarks belong
        to their respective owners.
      </p>

      <h2>Limitation of liability</h2>
      <p>
        Shomii is provided &ldquo;as is&rdquo;. To the extent allowed by law, we are not liable for losses arising from
        your use of the site or from purchases made with third parties.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about these terms? <Link href="/contact">Contact us</Link>.
      </p>
    </ProsePage>
  );
}
