import {
	useSuspenseInfiniteQuery,
	useSuspenseQuery,
} from '@tanstack/react-query';
import { Suspense } from 'react';
import { MovieCard } from '@/entities/movie/ui/movie-card';
import { watchedListQueryOptions } from '@/entities/watched/api/watched';
import {
	searchMoviesQueryOptions,
	uniqueMovies,
} from '@/features/search-movies/api/search-query';
import { SearchInput } from '@/features/search-movies/ui/search-input';
import { WatchedButton } from '@/features/toggle-watched/ui/watched-button';
import { Button } from '@/shared/ui/button';
import { Skeleton } from '@/shared/ui/skeleton';
import { MovieGrid, MovieGridSkeleton } from '@/widgets/movie-grid/movie-grid';

const resultsSkeleton = (
	<MovieGridSkeleton action={<Skeleton className='h-7 w-28 max-sm:h-10' />} />
);

function SearchResults({ query }: { query: string }) {
	const { data, hasNextPage, fetchNextPage, isFetchingNextPage } =
		useSuspenseInfiniteQuery(searchMoviesQueryOptions(query));
	const { data: watchedList } = useSuspenseQuery(watchedListQueryOptions());

	const movies = uniqueMovies(data.pages);
	const watchedIds = new Set(watchedList.map(item => item.tmdb_id));

	if (movies.length === 0) {
		return (
			<p className='animate-in text-muted-foreground duration-200 ease-out fade-in'>
				No movies found for &ldquo;{query}&rdquo;.
			</p>
		);
	}

	return (
		<div className='flex animate-in flex-col gap-6 duration-200 ease-out fade-in'>
			<MovieGrid>
				{movies.map((movie, index) => (
					<li key={movie.id}>
						<MovieCard
							eager={index < 5}
							tmdbId={movie.id}
							title={movie.title}
							posterPath={movie.poster_path}
							releaseDate={movie.release_date}
							voteAverage={movie.vote_average}
							action={
								<WatchedButton
									tmdbId={movie.id}
									movieTitle={movie.title}
									isWatched={watchedIds.has(movie.id)}
								/>
							}
						/>
					</li>
				))}
			</MovieGrid>
			{hasNextPage && (
				<Button
					variant='outline'
					className='self-center'
					disabled={isFetchingNextPage}
					onClick={() => void fetchNextPage()}
				>
					{isFetchingNextPage ? 'Loading…' : 'Load more'}
				</Button>
			)}
		</div>
	);
}

export function SearchPage({ query }: { query: string }) {
	return (
		<section className='flex flex-col gap-6'>
			<h1 className='sr-only'>Search</h1>
			<SearchInput query={query} />
			{query ? (
				// key resets the boundary so the skeleton shows for every new query.
				<Suspense key={query} fallback={resultsSkeleton}>
					<SearchResults query={query} />
				</Suspense>
			) : (
				<p className='text-muted-foreground'>Type a movie title to search.</p>
			)}
		</section>
	);
}
