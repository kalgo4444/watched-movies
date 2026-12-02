import { Skeleton } from "@/shared/ui/skeleton";

export default function Loading() {
  return (
    <div className="flex flex-col gap-6 sm:flex-row">
      <Skeleton className="aspect-2/3 w-40 rounded-xl sm:w-56" />
      <div className="flex flex-1 flex-col gap-3">
        <Skeleton className="h-9 w-2/3" />
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-20 w-full max-w-prose" />
      </div>
    </div>
  );
}
