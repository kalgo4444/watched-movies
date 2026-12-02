import { Suspense } from 'react';
import { MovieCard } from '@/entities/movie/ui/movie-card';
import { getWatchedTmdbIds } from '@/entities/watched/api/watched';
import {
	parsePage,
	searchMoviePages,
} from '@/features/search-movies/api/search-pages';
import { MAX_QUERY_LENGTH } from '@/features/search-movies/model/max-query-length';
import { LoadMoreLink } from '@/features/search-movies/ui/load-more-link';
import { SearchInput } from '@/features/search-movies/ui/search-input';
import { WatchedButton } from '@/features/toggle-watched/ui/watched-button';
import { requireUser } from '@/shared/lib/supabase/require-user';
import { Input } from '@/shared/ui/input';
import { Skeleton } from '@/shared/ui/skeleton';
import { MovieGrid, MovieGridSkeleton } from '@/widgets/movie-grid/movie-grid';

const resultsSkeleton = (
	<MovieGridSkeleton action={<Skeleton className='h-7 w-28 max-sm:h-10' />} />
);

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

async function SearchResults({ query, page }: { query: string; page: number }) {
	await requireUser();
	const { movies, hasMore } = await searchMoviePages(query, page);
	const watchedIds = await getWatchedTmdbIds(movies.map(movie => movie.id));

	if (movies.length === 0) {
		return (
			<p className='text-muted-foreground'>
				No movies found for &ldquo;{query}&rdquo;.
			</p>
		);
	}

	return (
		<div className='flex flex-col gap-6'>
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
			{hasMore && (
				<LoadMoreLink
					href={`/search?q=${encodeURIComponent(query)}&page=${page + 1}`}
				/>
			)}
		</div>
	);
}

async function SearchResultsByQuery({
	searchParams,
}: {
	searchParams: SearchParams;
}) {
	const { q, page } = await searchParams;
	const raw = (Array.isArray(q) ? q[0] : q)?.trim() ?? '';
	const pageCount = parsePage(Array.isArray(page) ? page[0] : page);
	const query = raw.slice(0, MAX_QUERY_LENGTH);

	if (!query) {
		return (
			<p className='text-muted-foreground'>Type a movie title to search.</p>
		);
	}

	// key resets the boundary so the skeleton shows for every new query.
	return (
		<Suspense key={query} fallback={resultsSkeleton}>
			<SearchResults query={query} page={pageCount} />
		</Suspense>
	);
}

export function SearchPage({ searchParams }: { searchParams: SearchParams }) {
	return (
		<section className='flex flex-col gap-6'>
			<h1 className='text-2xl font-semibold'>Search</h1>
			<Suspense fallback={<Input disabled placeholder='Search movies…' />}>
				<SearchInput />
			</Suspense>
			<Suspense fallback={resultsSkeleton}>
				<SearchResultsByQuery searchParams={searchParams} />
			</Suspense>
		</section>
	);
}
