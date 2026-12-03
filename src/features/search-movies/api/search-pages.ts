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
	// Page 1 first: its total_pages stops us requesting pages TMDB doesn't have,
	// so a `?page=10` link can't trigger 10 TMDB calls for a short result list.
	const first = await searchMovies(query, 1);
	const lastPage = Math.min(pageCount, first.total_pages, MAX_PAGES);
	const rest = await Promise.all(
		Array.from({ length: Math.max(lastPage - 1, 0) }, (_, i) =>
			searchMovies(query, i + 2),
		),
	);
	// TMDB can repeat a movie across pages.
	const unique = new Map(
		[first, ...rest]
			.flatMap(page => page.results)
			.map(movie => [movie.id, movie]),
	);
	return {
		movies: [...unique.values()],
		hasMore: pageCount < Math.min(first.total_pages, MAX_PAGES),
	};
}
