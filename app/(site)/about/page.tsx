import type { Metadata } from "next";
import Link from "next/link";
import { HandHeart, ListChecks, Scale, Store } from "lucide-react";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "About",
  description:
    "Shomii is a product discovery platform that helps you find useful, quality products without searching through endless listings.",
  alternates: { canonical: "/about" },
};

const PRINCIPLES = [
  {
    icon: ListChecks,
    title: "Products are selected manually",
    text: "Every item on Shomii is chosen by a person who looked at what it does, what it costs and who it's for. Nothing is added automatically from a feed.",
  },
  {
    icon: HandHeart,
    title: "Information is presented clearly",
    text: "Prices, specifications, pros and cons sit side by side so you can make up your mind quickly, without wading through marketing copy.",
  },
  {
    icon: Scale,
    title: "Recommendations are honest",
    text: "If something has a drawback, we say so. Affiliate commissions never decide what gets listed or how it's described.",
  },
  {
    icon: Store,
    title: "We don't sell products",
    text: "Shomii doesn't take payments, ship orders or hold stock. When you choose “View Deal”, you buy directly from the merchant.",
  },
];

export default function AboutPage() {
  return (
    <>
      <Container className="pt-12 sm:pt-20">
        <div className="max-w-3xl">
          <p className="mb-3 text-xs font-semibold tracking-[0.16em] text-brand-strong uppercase">About Shomii</p>
          <h1 className="text-4xl leading-[1.05] font-semibold tracking-[-0.045em] text-ink sm:text-6xl">
            Only quality, <span className="font-display font-normal text-brand-strong italic">always</span> worth it.
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-muted sm:text-xl">
            Shomii is a product discovery platform built to help people find useful products without having to search
            through endless listings.
          </p>
          <p className="mt-4 text-[15px] leading-relaxed text-neutral-700">
            We believe every purchase should be worth your money. So we carefully pick products that offer real value,
            reliability and usefulness, and leave out the rest. The goal is simple: help you find things worth buying,
            without wasting money on poor-quality items.
          </p>
        </div>
      </Container>

      <Container className="mt-16">
        <h2 className="text-2xl font-semibold tracking-tight text-ink">How we curate</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {PRINCIPLES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-[var(--radius-card)] border border-line bg-surface p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-soft text-brand-strong">
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <h3 className="mt-4 font-semibold tracking-tight text-ink">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
            </div>
          ))}
        </div>
      </Container>

      <Container className="mt-16">
        <div className="flex flex-col items-start justify-between gap-6 rounded-[1.75rem] bg-ink p-8 text-white sm:flex-row sm:items-center sm:p-12">
          <div>
            <p className="text-2xl font-semibold tracking-tight">Shop smart. Choose quality. Choose Shomii.</p>
            <p className="mt-2 text-sm text-neutral-400">Start with what we&apos;ve picked so far.</p>
          </div>
          <Link href="/products" className="btn bg-white text-ink hover:bg-neutral-200">
            Explore Products
          </Link>
        </div>
      </Container>
    </>
  );
}
