import { describe, expect, it, vi } from 'vitest';
import type { SearchMoviesResponse } from '@/entities/movie/model/types';
import {
	MAX_PAGES,
	searchMoviesQueryOptions,
	uniqueMovies,
} from './search-query';

vi.mock('@/entities/movie/api/movie', () => ({
	movieKeys: { search: (query: string) => ['movies', 'search', query] },
	searchMoviesFn: vi.fn(),
}));

function response(page: number, totalPages: number, ids = [page]) {
	return {
		page,
		total_pages: totalPages,
		total_results: totalPages * 20,
		results: ids.map(id => ({
			id,
			title: `Movie ${id}`,
			poster_path: null,
			release_date: '',
			vote_average: 0,
		})),
	} satisfies SearchMoviesResponse;
}

function nextPage(last: SearchMoviesResponse) {
	const { getNextPageParam } = searchMoviesQueryOptions('x');
	return getNextPageParam(last, [last], last.page, [last.page]);
}

describe('searchMoviesQueryOptions', () => {
	it('keys the cache by query', () => {
		expect(searchMoviesQueryOptions('dune').queryKey).toEqual([
			'movies',
			'search',
			'dune',
		]);
	});

	it('asks for the next page while TMDB has more', () => {
		expect(nextPage(response(1, 3))).toBe(2);
	});

	it('stops at the last TMDB page', () => {
		expect(nextPage(response(2, 2))).toBeUndefined();
	});

	it('stops at an empty result', () => {
		expect(nextPage(response(1, 0, []))).toBeUndefined();
	});

	it(`stops after ${MAX_PAGES} pages`, () => {
		expect(nextPage(response(MAX_PAGES, 50))).toBeUndefined();
	});
});

describe('uniqueMovies', () => {
	it('drops a movie TMDB repeats on a later page', () => {
		const movies = uniqueMovies([
			response(1, 2, [1, 2]),
			response(2, 2, [2, 3]),
		]);
		expect(movies.map(movie => movie.id)).toEqual([1, 2, 3]);
	});
});
