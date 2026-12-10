import type { Metadata } from "next";
import Link from "next/link";
import { ProsePage } from "@/components/layout/ProsePage";

export const metadata: Metadata = {
  title: "Affiliate Disclosure",
  description: "How Shomii earns money through affiliate links, and what that means for you.",
  alternates: { canonical: "/affiliate-disclosure" },
};

export default function AffiliateDisclosurePage() {
  return (
    <ProsePage
      eyebrow="Transparency"
      title="Affiliate Disclosure"
      intro="Shomii is free to use. To keep it running, we may earn a commission when you buy something through some of the links on this site."
    >
      <h2>What is an affiliate link?</h2>
      <p>
        Some &ldquo;View Deal&rdquo; buttons on Shomii are affiliate links. When you click one and then make a
        qualifying purchase on the merchant&apos;s website, the merchant or affiliate network may pay us a small
        commission.
      </p>

      <h2>Does it cost you more?</h2>
      <p>
        No. The price you pay is set by the merchant and is the same whether or not you arrive through Shomii.
      </p>

      <h2>Does it affect what we recommend?</h2>
      <p>
        We choose products for their quality, usefulness and value. Whether a product has an affiliate programme does not
        decide whether we list it or what we say about it, and we include drawbacks where we know of them.
      </p>

      <h2>Please use your own judgement</h2>
      <p>
        An affiliate relationship does not mean a product is right for everyone. Check the details, price, warranty and
        return policy on the merchant&apos;s site before you buy. Prices and availability can change after we last
        checked them.
      </p>

      <h2>Who you buy from</h2>
      <p>
        Shomii does not sell products, take payments or handle delivery. Your purchase is between you and the merchant,
        and their terms apply.
      </p>

      <p>
        Questions? <Link href="/contact">Get in touch</Link>.
      </p>
    </ProsePage>
  );
}
