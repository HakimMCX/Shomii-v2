import Link from "next/link";
import { ArrowRight, BadgeCheck, Eye, Scale, Sparkles } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProductGrid } from "@/components/products/ProductCard";
import { CollectionCard } from "@/components/collections/CollectionCard";
import { NewsletterForm } from "@/components/forms/NewsletterForm";
import { HeroVisual } from "@/components/home/HeroVisual";
import { getFeaturedProducts, getLatestProducts, getPopularProducts } from "@/lib/data/products";
import { getPublishedCollections } from "@/lib/data/collections";

// Re-render at most every 5 minutes; admin changes also revalidate instantly.
export const revalidate = 300;

const PRINCIPLES = [
  { icon: BadgeCheck, title: "Picked by hand", text: "Every product is chosen and written up by a person, not scraped from a feed." },
  { icon: Eye, title: "Clear details", text: "Prices, specs, pros and cons laid out plainly, so you can decide quickly." },
  { icon: Scale, title: "Honest about money", text: "We may earn a commission. It never decides what gets listed." },
];

export default async function HomePage() {
  const [featured, latest, popular, collections] = await Promise.all([
    getFeaturedProducts(8),
    getLatestProducts(8),
    getPopularProducts(4),
    getPublishedCollections({ limit: 3 }),
  ]);

  const nothingYet = featured.length === 0 && latest.length === 0;

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <Container className="grid items-center gap-10 pt-12 pb-16 md:grid-cols-[1.05fr_1fr] md:pt-20 md:pb-24 lg:gap-16">
          <div className="animate-fade-up">
            <p className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1 text-xs font-medium text-neutral-600">
              <Sparkles className="h-3.5 w-3.5 text-brand-strong" aria-hidden />
              Only Quality, Always Worth It.
            </p>
            <h1 className="mt-6 text-[2.6rem] leading-[1.02] font-semibold tracking-[-0.045em] text-ink sm:text-6xl lg:text-[4.6rem]">
              Discover products{" "}
              <span className="font-display font-normal tracking-[-0.02em] text-brand-strong italic">worth</span> your
              attention.
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted">
              Thoughtfully curated products, useful gadgets, and everyday essentials worth exploring.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link href="/products" className="btn-primary h-12 px-7 text-[15px]">
                Explore Products <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link href="/collections" className="btn-ghost h-12 px-5 text-[15px]">
                Browse collections
              </Link>
            </div>
            <p className="mt-10 text-sm text-neutral-500">Shop smart. Choose quality. Choose Shomii.</p>
          </div>
          <HeroVisual products={featured.length ? featured : latest} />
        </Container>
      </section>

      {nothingYet && (
        <Container className="pb-8">
          <EmptyState
            icon={Sparkles}
            title="The first picks are on their way"
            description="We're still curating. Check back soon for products worth your money."
          />
        </Container>
      )}

      {featured.length > 0 && (
        <Container as="section" className="py-14 sm:py-20">
          <SectionHeader
            eyebrow="Featured"
            title="Editor's picks"
            description="Products we keep coming back to, chosen for quality and value."
            href="/products"
          />
          <ProductGrid products={featured} priorityCount={2} />
        </Container>
      )}

      {/* Principles */}
      <section className="border-y border-line bg-surface">
        <Container className="grid gap-8 py-14 sm:grid-cols-3 sm:py-16">
          {PRINCIPLES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand-strong">
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <div>
                <h3 className="font-semibold tracking-tight text-ink">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{text}</p>
              </div>
            </div>
          ))}
        </Container>
      </section>

      {latest.length > 0 && (
        <Container as="section" className="py-14 sm:py-20">
          <SectionHeader
            eyebrow="Just added"
            title="Latest discoveries"
            description="Fresh finds, newest first."
            href="/products?sort=newest"
          />
          <ProductGrid products={latest} />
        </Container>
      )}

      {popular.length > 0 && (
        <Container as="section" className="py-14 sm:py-20">
          <SectionHeader
            eyebrow="Popular"
            title="What people are checking out"
            description="Ranked by how many visitors went to view the deal."
            href="/products?sort=popular"
          />
          <ProductGrid products={popular} />
        </Container>
      )}

      {collections.length > 0 && (
        <section className="bg-surface py-14 sm:py-20">
          <Container>
            <SectionHeader
              eyebrow="Collections"
              title="Curated collections"
              description="Short lists for specific needs and budgets."
              href="/collections"
            />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {collections.map((c) => (
                <CollectionCard key={c.id} collection={c} />
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* Newsletter */}
      <Container as="section" className="pt-20">
        <div className="relative overflow-hidden rounded-[2rem] bg-ink px-6 py-14 text-center sm:px-12 sm:py-20">
          <div
            className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-brand/25 blur-3xl"
            aria-hidden
          />
          <div className="relative mx-auto max-w-xl">
            <h2 className="text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
              Good finds, <span className="font-display font-normal italic">occasionally.</span>
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-neutral-400">
              Leave your email to hear about new picks and collections. We only use it for Shomii updates.
            </p>
            <div className="mx-auto mt-8 max-w-md text-left [&_.btn-primary]:bg-brand [&_.btn-primary]:text-ink [&_.btn-primary:hover]:bg-[#5fd3db]">
              <NewsletterForm />
            </div>
          </div>
        </div>
      </Container>
    </>
  );
}
