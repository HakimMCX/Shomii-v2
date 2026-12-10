import { Skeleton } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <div role="status" aria-label="Loading">
      <Skeleton dark className="mb-2 h-7 w-48" />
      <Skeleton dark className="mb-8 h-4 w-72" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton dark key={i} className="h-32 rounded-2xl" />
        ))}
      </div>
      <Skeleton dark className="mt-6 h-80 rounded-2xl" />
    </div>
  );
}
