import 'server-only';
import { createClient } from '@/shared/lib/supabase/server';
import type { WatchedMovie } from '../model/types';

const TABLE = 'watched_movies';

export async function getWatchedList(): Promise<WatchedMovie[]> {
	const supabase = await createClient();
	const { data, error } = await supabase
		.from(TABLE)
		.select('*')
		.order('watched_at', { ascending: false })
		.order('created_at', { ascending: false })
		.returns<WatchedMovie[]>();
	if (error) throw new Error(error.message);
	return data;
}

export async function getWatchedByTmdbId(
	tmdbId: number,
): Promise<WatchedMovie | null> {
	const supabase = await createClient();
	const { data, error } = await supabase
		.from(TABLE)
		.select('*')
		.eq('tmdb_id', tmdbId)
		.maybeSingle<WatchedMovie>();
	if (error) throw new Error(error.message);
	return data;
}

/** Which of `tmdbIds` are in the user's list. */
export async function getWatchedTmdbIds(
	tmdbIds: number[],
): Promise<Set<number>> {
	if (tmdbIds.length === 0) return new Set();
	const supabase = await createClient();
	const { data, error } = await supabase
		.from(TABLE)
		.select('tmdb_id')
		.in('tmdb_id', tmdbIds)
		.returns<Pick<WatchedMovie, 'tmdb_id'>[]>();
	if (error) throw new Error(error.message);
	return new Set(data.map(row => row.tmdb_id));
}
