import { Suspense } from 'react';
import { MovieCard } from '@/entities/movie/ui/movie-card';
import { getWatchedTmdbIds } from '@/entities/watched/api/watched';
import { MAX_QUERY_LENGTH } from '@/features/search-movies/max-query-length';
import { SearchInput } from '@/features/search-movies/search-input';
import { WatchedButton } from '@/features/toggle-watched/ui/watched-button';
import { requireUser } from '@/shared/lib/supabase/require-user';
import { Input } from '@/shared/ui/input';
import { MovieGrid, MovieGridSkeleton } from '@/widgets/movie-grid/movie-grid';
import { LoadMoreLink } from './load-more-link';
import { parsePage, searchMoviePages } from './search-results-data';

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

async function SearchResults({ query, page }: { query: string; page: number }) {
	await requireUser();
	const [{ movies, hasMore }, watchedIds] = await Promise.all([
		searchMoviePages(query, page),
		getWatchedTmdbIds(),
	]);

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
				{movies.map(movie => (
					<li key={movie.id}>
						<MovieCard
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
		<Suspense key={query} fallback={<MovieGridSkeleton />}>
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
			<Suspense fallback={<MovieGridSkeleton />}>
				<SearchResultsByQuery searchParams={searchParams} />
			</Suspense>
		</section>
	);
}
