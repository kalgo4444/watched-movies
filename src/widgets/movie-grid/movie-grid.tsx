import type { ReactNode } from "react";
import { Skeleton } from "@/shared/ui/skeleton";

const GRID_CLASSES =
  "grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5";

export function MovieGrid({ children }: { children: ReactNode }) {
  return <ul className={GRID_CLASSES}>{children}</ul>;
}

export function MovieGridSkeleton({ count = 10 }: { count?: number }) {
  return (
    <div className={GRID_CLASSES}>
      {Array.from({ length: count }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static placeholder list
        <div key={i} className="flex flex-col gap-2">
          <Skeleton className="aspect-2/3 w-full rounded-xl" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/3" />
        </div>
      ))}
    </div>
  );
}
