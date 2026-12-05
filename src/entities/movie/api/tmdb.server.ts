import { TmdbError, tmdbGet } from '@/shared/api/tmdb-client.server';
import type { MovieDetails, SearchMoviesResponse } from '../model/types';

export function fetchSearchMovies(
	query: string,
	page: number,
): Promise<SearchMoviesResponse> {
	return tmdbGet<SearchMoviesResponse>('/search/movie', {
		query,
		page,
		include_adult: false,
	});
}

/** Returns null when TMDB has no movie with this id. */
export async function fetchMovie(id: number): Promise<MovieDetails | null> {
	try {
		return await tmdbGet<MovieDetails>(`/movie/${id}`);
	} catch (error) {
		if (error instanceof TmdbError && error.status === 404) {
			return null;
		}
		throw error;
	}
}
