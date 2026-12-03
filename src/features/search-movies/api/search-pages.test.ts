import { beforeEach, describe, expect, it, vi } from 'vitest';
import { searchMovies } from '@/entities/movie/api/tmdb';
import type { SearchMoviesResponse } from '@/entities/movie/model/types';
import { searchMoviePages } from './search-pages';

vi.mock('@/entities/movie/api/tmdb', () => ({ searchMovies: vi.fn() }));

const mockedSearch = vi.mocked(searchMovies);

function respondWith(totalPages: number) {
	mockedSearch.mockImplementation(
		async (_query, page = 1): Promise<SearchMoviesResponse> => ({
			page,
			results: [
				{
					id: page,
					title: `Movie ${page}`,
					poster_path: null,
					release_date: '',
					vote_average: 0,
				},
			],
			total_pages: totalPages,
			total_results: totalPages * 20,
		}),
	);
}

describe('searchMoviePages', () => {
	beforeEach(() => mockedSearch.mockReset());

	it('requests only pages TMDB has, even when the URL asks for more', async () => {
		respondWith(2);
		const { movies, hasMore } = await searchMoviePages('x', 10);
		expect(mockedSearch).toHaveBeenCalledTimes(2);
		expect(movies).toHaveLength(2);
		expect(hasMore).toBe(false);
	});

	it('requests one page for an empty result', async () => {
		respondWith(0);
		const { movies, hasMore } = await searchMoviePages('x', 10);
		expect(mockedSearch).toHaveBeenCalledTimes(1);
		expect(movies).toHaveLength(1);
		expect(hasMore).toBe(false);
	});

	it('loads pages up to the requested count', async () => {
		respondWith(50);
		const { movies, hasMore } = await searchMoviePages('x', 3);
		expect(mockedSearch).toHaveBeenCalledTimes(3);
		expect(movies.map(movie => movie.id)).toEqual([1, 2, 3]);
		expect(hasMore).toBe(true);
	});
});
