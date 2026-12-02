'use server';

import { revalidatePath } from 'next/cache';
import { getMovie } from '@/entities/movie/api/tmdb';
import { getSignedInClient } from '@/shared/lib/supabase/server';
import { isValidTmdbId, parseAddWatchedInput } from './model/input';

export type ActionResult = { ok: true } | { ok: false; error: string };

const UNIQUE_VIOLATION = '23505';
const NOT_SIGNED_IN: ActionResult = { ok: false, error: 'Not signed in' };

/** TMDB average as a 1-10 integer; null when the movie has no votes. */
function toDefaultRating(voteAverage: number): number | null {
	return Math.round(voteAverage) || null;
}

function revalidateMovies() {
	// "layout" also covers /movies/[id].
	revalidatePath('/movies', 'layout');
}

// Server Actions are public endpoints: validate input and verify the user here.
export async function addWatched(rawInput: unknown): Promise<ActionResult> {
	const input = parseAddWatchedInput(rawInput);
	if (typeof input === 'string') return { ok: false, error: input };

	const supabase = await getSignedInClient();
	if (!supabase) return NOT_SIGNED_IN;

	const movie = await getMovie(input.tmdbId);
	if (!movie) return { ok: false, error: 'Movie not found' };

	const { error } = await supabase.from('watched_movies').insert({
		tmdb_id: movie.id,
		title: movie.title,
		poster_path: movie.poster_path,
		release_date: movie.release_date || null,
		vote_average: movie.vote_average,
		my_rating: input.myRating ?? toDefaultRating(movie.vote_average),
		watched_at: input.watchedAt,
	});
	if (error) {
		if (error.code === UNIQUE_VIOLATION) {
			return { ok: false, error: 'Already in your watched list' };
		}
		console.error('add watched failed', error.code);
		return { ok: false, error: 'Could not save. Try again.' };
	}

	revalidateMovies();
	return { ok: true };
}

export async function removeWatched(tmdbId: number): Promise<ActionResult> {
	if (!isValidTmdbId(tmdbId)) return { ok: false, error: 'Invalid movie id' };

	const supabase = await getSignedInClient();
	if (!supabase) return NOT_SIGNED_IN;

	const { error } = await supabase
		.from('watched_movies')
		.delete()
		.eq('tmdb_id', tmdbId);
	if (error) {
		console.error('remove watched failed', error.code);
		return { ok: false, error: 'Could not remove. Try again.' };
	}

	revalidateMovies();
	return { ok: true };
}
