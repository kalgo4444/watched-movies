import { Skeleton } from '@/shared/ui/skeleton';
import { MovieGridSkeleton } from '@/widgets/movie-grid/movie-grid';

/** Placeholder for WatchedInfo. */
const watchedInfoSkeleton = (
	<div className='flex flex-col gap-0.5'>
		<Skeleton className='my-0.5 h-3 w-1/2' />
		<Skeleton className='my-0.5 h-3 w-2/3' />
	</div>
);

export function MoviesListSkeleton() {
	return (
		<section className='flex flex-col gap-6'>
			<h1 className='flex items-center gap-2 text-2xl font-semibold'>
				My movies <Skeleton className='h-6 w-10' />
			</h1>
			<MovieGridSkeleton details={watchedInfoSkeleton} />
		</section>
	);
}
