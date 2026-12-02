import { Skeleton } from "@/shared/ui/skeleton";
import { MovieGridSkeleton } from "@/widgets/movie-grid/movie-grid";

export default function Loading() {
  return (
    <div className="flex flex-col gap-6">
      <Skeleton className="h-8 w-48" />
      <MovieGridSkeleton />
    </div>
  );
}
