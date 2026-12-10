import type { Metadata } from "next";
import { LayoutGrid } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { EmptyState } from "@/components/ui/EmptyState";
import { CollectionCard } from "@/components/collections/CollectionCard";
import { getPublishedCollections } from "@/lib/data/collections";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Collections",
  description: "Curated product lists from Shomii for specific needs, budgets and occasions.",
  alternates: { canonical: "/collections" },
};

export default async function CollectionsPage() {
  const collections = await getPublishedCollections();

  return (
    <Container className="pt-12 sm:pt-16">
      <header className="mb-10 max-w-2xl">
        <p className="mb-2 text-xs font-semibold tracking-[0.16em] text-brand-strong uppercase">Collections</p>
        <h1 className="text-4xl font-semibold tracking-[-0.04em] text-ink sm:text-5xl">Curated collections</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">
          Short, considered lists that answer one question each, like what to buy on a budget or what makes a desk
          better.
        </p>
      </header>

      {collections.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {collections.map((c) => (
            <CollectionCard key={c.id} collection={c} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={LayoutGrid}
          title="No collections yet"
          description="Collections will appear here once they're published."
        />
      )}
    </Container>
  );
}
