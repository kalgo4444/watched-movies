import { searchMovies } from '@/entities/movie/api/tmdb';
import type { MovieShort } from '@/entities/movie/model/types';

export const MAX_PAGES = 10;

export function parsePage(raw: string | undefined): number {
	const page = Number(raw);
	return Number.isInteger(page) && page > 0 ? Math.min(page, MAX_PAGES) : 1;
}

/** All results up to `pageCount`, so "Load more" extends the list instead of replacing it. */
export async function searchMoviePages(
	query: string,
	pageCount: number,
): Promise<{ movies: MovieShort[]; hasMore: boolean }> {
	const pages = await Promise.all(
		Array.from({ length: pageCount }, (_, i) => searchMovies(query, i + 1)),
	);
	// TMDB can repeat a movie across pages.
	const unique = new Map(
		pages.flatMap(page => page.results).map(movie => [movie.id, movie]),
	);
	const totalPages = pages[0]?.total_pages ?? 0;
	return {
		movies: [...unique.values()],
		hasMore: pageCount < Math.min(totalPages, MAX_PAGES),
	};
}
