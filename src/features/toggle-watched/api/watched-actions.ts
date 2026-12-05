import { createServerFn } from '@tanstack/react-start';
import { fetchMovie } from '@/entities/movie/api/tmdb.server';
import { isValidTmdbId } from '@/entities/movie/model/tmdb-id';
import type { MovieDetails } from '@/entities/movie/model/types';
import { WATCHED_TABLE } from '@/entities/watched/api/watched';
import type { WatchedMovie } from '@/entities/watched/model/types';
import { authMiddleware } from '@/shared/api/auth-middleware';
import { parseAddWatchedInput } from '../model/input';
import type { AddWatchedInput } from '../model/input';

type ActionError = { ok: false; error: string };
export type ActionResult = { ok: true } | ActionError;
/** Returns the saved row so the client updates its cache without a refetch. */
export type AddWatchedResult = { ok: true; movie: WatchedMovie } | ActionError;

const UNIQUE_VIOLATION = '23505';
const SAVE_FAILED: ActionError = {
	ok: false,
	error: 'Could not save. Try again.',
};

// The snapshot is fetched from TMDB here, never taken from the client.
export const addWatchedFn = createServerFn({ method: 'POST' })
	.middleware([authMiddleware])
	.validator((input: AddWatchedInput) => input)
	.handler(async ({ data, context }): Promise<AddWatchedResult> => {
		const input = parseAddWatchedInput(data);
		if (typeof input === 'string') {
			return { ok: false, error: input };
		}

		let movie: MovieDetails | null;
		try {
			movie = await fetchMovie(input.tmdbId);
		} catch {
			console.error('add watched failed: TMDB lookup');
			return SAVE_FAILED;
		}
		if (!movie) {
			return { ok: false, error: 'Movie not found' };
		}

		const { data: saved, error } = await context.supabase
			.from(WATCHED_TABLE)
			.insert({
				tmdb_id: movie.id,
				title: movie.title,
				poster_path: movie.poster_path,
				release_date: movie.release_date || null,
				vote_average: movie.vote_average,
				my_rating: input.myRating,
				watched_at: input.watchedAt,
			})
			.select('*')
			.returns<Array<WatchedMovie>>()
			.single();
		if (error) {
			if (error.code === UNIQUE_VIOLATION) {
				return { ok: false, error: 'Already in your watched list' };
			}
			console.error('add watched failed', error.code);
			return SAVE_FAILED;
		}
		return { ok: true, movie: saved };
	});

export const removeWatchedFn = createServerFn({ method: 'POST' })
	.middleware([authMiddleware])
	.validator((tmdbId: number) => tmdbId)
	.handler(async ({ data, context }): Promise<ActionResult> => {
		if (!isValidTmdbId(data)) {
			return { ok: false, error: 'Invalid movie id' };
		}

		const { error } = await context.supabase
			.from(WATCHED_TABLE)
			.delete()
			.eq('tmdb_id', data);
		if (error) {
			console.error('remove watched failed', error.code);
			return { ok: false, error: 'Could not remove. Try again.' };
		}
		return { ok: true };
	});
