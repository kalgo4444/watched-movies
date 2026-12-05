import { queryOptions } from '@tanstack/react-query';
import { createServerFn } from '@tanstack/react-start';
import { authMiddleware } from '@/shared/api/auth-middleware';
import { MAX_QUERY_LENGTH } from '../model/max-query-length';
import { isValidTmdbId } from '../model/tmdb-id';
import { fetchMovie, fetchSearchMovies } from './tmdb.server';

const MAX_TMDB_PAGE = 500;

export type SearchMoviesInput = { query: string; page: number };

export const getMovieFn = createServerFn({ method: 'GET' })
	.middleware([authMiddleware])
	.validator((id: number) => {
		if (!isValidTmdbId(id)) {
			throw new Error('Invalid movie id');
		}
		return id;
	})
	.handler(({ data }) => fetchMovie(data));

export const searchMoviesFn = createServerFn({ method: 'GET' })
	.middleware([authMiddleware])
	.validator(({ query, page }: SearchMoviesInput) => {
		const trimmed = typeof query === 'string' ? query.trim() : '';
		if (!trimmed || trimmed.length > MAX_QUERY_LENGTH) {
			throw new Error('Invalid query');
		}
		if (!Number.isInteger(page) || page < 1 || page > MAX_TMDB_PAGE) {
			throw new Error('Invalid page');
		}
		return { query: trimmed, page };
	})
	.handler(({ data }) => fetchSearchMovies(data.query, data.page));

export const movieKeys = {
	all: ['movies'] as const,
	detail: (id: number) => [...movieKeys.all, 'detail', id] as const,
	search: (query: string) => [...movieKeys.all, 'search', query] as const,
};

// TMDB movie data rarely changes: keep it fresh for a day.
export const movieQueryOptions = (id: number) =>
	queryOptions({
		queryKey: movieKeys.detail(id),
		queryFn: () => getMovieFn({ data: id }),
		staleTime: 24 * 60 * 60_000,
	});
