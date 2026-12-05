import { infiniteQueryOptions } from '@tanstack/react-query';
import { movieKeys, searchMoviesFn } from '@/entities/movie/api/movie';
import type {
	MovieShort,
	SearchMoviesResponse,
} from '@/entities/movie/model/types';

export const MAX_PAGES = 10;

/** "Load more" pages of one query; each query string has its own cache entry. */
export const searchMoviesQueryOptions = (query: string) =>
	infiniteQueryOptions({
		queryKey: movieKeys.search(query),
		queryFn: ({ pageParam }) =>
			searchMoviesFn({ data: { query, page: pageParam } }),
		initialPageParam: 1,
		getNextPageParam: (last: SearchMoviesResponse) =>
			last.page < Math.min(last.total_pages, MAX_PAGES)
				? last.page + 1
				: undefined,
		staleTime: 60 * 60_000,
	});

/** TMDB can repeat a movie across pages. */
export function uniqueMovies(
	pages: Array<SearchMoviesResponse>,
): Array<MovieShort> {
	const byId = new Map(
		pages.flatMap(page => page.results).map(movie => [movie.id, movie]),
	);
	return [...byId.values()];
}
