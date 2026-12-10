import { Container } from "@/components/ui/Container";
import { ProductGridSkeleton, Skeleton } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <Container className="pt-12 pb-8 sm:pt-16">
      <Skeleton className="mb-3 h-3 w-20" />
      <Skeleton className="mb-4 h-11 w-72" />
      <Skeleton className="mb-8 h-4 w-96 max-w-full" />
      <Skeleton className="mb-10 h-[74px] w-full rounded-[var(--radius-card)]" />
      <ProductGridSkeleton />
    </Container>
  );
}
