import { Container } from "@/components/ui/Container";
import { Skeleton } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <Container className="pt-6 sm:pt-10" >
      <Skeleton className="mb-6 h-3 w-64" />
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16" role="status" aria-label="Loading product">
        <Skeleton className="aspect-square w-full rounded-[1.75rem]" />
        <div className="space-y-4">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-10 w-4/5" />
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="mt-6 h-9 w-40" />
          <Skeleton className="mt-6 h-36 w-full rounded-[var(--radius-card)]" />
        </div>
      </div>
    </Container>
  );
}
