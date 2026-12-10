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
      <section className="relative">
        <Container className="grid items-center gap-10 pt-14 pb-16 md:grid-cols-[1.05fr_1fr] md:pt-20 md:pb-24 lg:gap-14">
          <div className="animate-fade-up">
            <p className="glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium text-ink-soft">
              <Sparkles className="h-3.5 w-3.5 text-brand" aria-hidden />
              Only Quality, Always Worth It.
            </p>
            <h1 className="mt-7 text-[2.7rem] leading-[1.02] font-semibold tracking-[-0.045em] text-ink sm:text-6xl lg:text-[4.75rem]">
              Discover products{" "}
              <span className="text-gradient font-display font-normal tracking-[-0.01em] italic">worth</span> your
              attention.
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted">
              Thoughtfully curated products, useful gadgets, and everyday essentials worth exploring.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link href="/products" className="btn-brand h-12 px-7 text-[15px]">
                Explore Products <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link href="/collections" className="btn-outline h-12 px-6 text-[15px]">
                Browse collections
              </Link>
            </div>
            <p className="mt-10 text-sm text-muted">Shop smart. Choose quality. Choose Shomii.</p>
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
      <Container as="section" className="py-10">
        <div className="grid gap-4 sm:grid-cols-3">
          {PRINCIPLES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="glass rounded-[var(--radius-card)] p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-soft text-brand-strong ring-1 ring-brand/25">
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <h3 className="mt-4 font-semibold tracking-tight text-ink">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{text}</p>
            </div>
          ))}
        </div>
      </Container>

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
        <Container as="section" className="py-14 sm:py-20">
          <SectionHeader
            eyebrow="Collections"
            title="Curated collections"
            description="Short lists for specific needs and budgets."
            href="/collections"
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {collections.map((c) => (
              <CollectionCard key={c.id} collection={c} />
            ))}
          </div>
        </Container>
      )}

      {/* Newsletter */}
      <Container as="section" className="pt-16">
        <div className="glass relative overflow-hidden rounded-[2.25rem] px-6 py-14 text-center sm:px-12 sm:py-20">
          <div
            className="pointer-events-none absolute -top-28 left-1/2 h-72 w-[40rem] -translate-x-1/2 rounded-full bg-brand/25 blur-3xl"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute -right-20 -bottom-28 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl"
            aria-hidden
          />
          <div className="relative mx-auto max-w-xl">
            <h2 className="text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
              Good finds, <span className="text-gradient font-display font-normal italic">occasionally.</span>
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted">
              Leave your email to hear about new picks and collections. We only use it for Shomii updates.
            </p>
            <div className="mx-auto mt-8 max-w-md text-left">
              <NewsletterForm />
            </div>
          </div>
        </div>
      </Container>
    </>
  );
}
