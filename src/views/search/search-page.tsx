import { Suspense } from 'react';
import { searchMovies } from '@/entities/movie/api/tmdb';
import { MovieCard } from '@/entities/movie/ui/movie-card';
import { getWatchedTmdbIds } from '@/entities/watched/api/watched';
import { MAX_QUERY_LENGTH } from '@/features/search-movies/max-query-length';
import { SearchInput } from '@/features/search-movies/search-input';
import { WatchedButton } from '@/features/toggle-watched/ui/watched-button';
import { requireUser } from '@/shared/lib/supabase/require-user';
import { Input } from '@/shared/ui/input';
import { MovieGrid, MovieGridSkeleton } from '@/widgets/movie-grid/movie-grid';

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

async function SearchResults({ query }: { query: string }) {
	await requireUser();
	const [{ results }, watchedIds] = await Promise.all([
		searchMovies(query),
		getWatchedTmdbIds(),
	]);

	if (results.length === 0) {
		return (
			<p className='text-muted-foreground'>
				No movies found for &ldquo;{query}&rdquo;.
			</p>
		);
	}

	return (
		<MovieGrid>
			{results.map(movie => (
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
								redirectTo='/movies'
							/>
						}
					/>
				</li>
			))}
		</MovieGrid>
	);
}

async function SearchResultsByQuery({
	searchParams,
}: {
	searchParams: SearchParams;
}) {
	const { q } = await searchParams;
	const raw = (Array.isArray(q) ? q[0] : q)?.trim() ?? '';
	const query = raw.slice(0, MAX_QUERY_LENGTH);

	if (!query) {
		return (
			<p className='text-muted-foreground'>Type a movie title to search.</p>
		);
	}

	// key resets the boundary so the skeleton shows for every new query.
	return (
		<Suspense key={query} fallback={<MovieGridSkeleton />}>
			<SearchResults query={query} />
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
