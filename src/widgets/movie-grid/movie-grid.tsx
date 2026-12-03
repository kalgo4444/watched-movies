import type { ReactNode } from 'react';
import {
	MovieCardSkeleton,
	type MovieCardSkeletonProps,
} from '@/entities/movie/ui/movie-card';

const GRID_CLASSES =
	'grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5';

export function MovieGrid({ children }: { children: ReactNode }) {
	return <ul className={GRID_CLASSES}>{children}</ul>;
}

export function MovieGridSkeleton({
	count = 10,
	...card
}: MovieCardSkeletonProps & { count?: number }) {
	return (
		<MovieGrid>
			{Array.from({ length: count }, (_, i) => (
				// biome-ignore lint/suspicious/noArrayIndexKey: static placeholder list
				<li key={i}>
					<MovieCardSkeleton {...card} />
				</li>
			))}
		</MovieGrid>
	);
}
