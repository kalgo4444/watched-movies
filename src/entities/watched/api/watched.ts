import { queryOptions } from '@tanstack/react-query';
import { createServerFn } from '@tanstack/react-start';
import { authMiddleware } from '@/shared/api/auth-middleware';
import type { WatchedMovie } from '../model/types';

export const WATCHED_TABLE = 'watched_movies';

// RLS scopes rows to the signed-in user, so queries leave user_id out.
export const getWatchedListFn = createServerFn({ method: 'GET' })
	.middleware([authMiddleware])
	.handler(async ({ context }) => {
		const { data, error } = await context.supabase
			.from(WATCHED_TABLE)
			.select('*')
			.order('watched_at', { ascending: false })
			.order('created_at', { ascending: false })
			.returns<Array<WatchedMovie>>();
		if (error) {
			console.error('watched list failed', error.code);
			throw new Error('Could not load your movies');
		}
		return data;
	});

export const watchedKeys = {
	all: ['watched'] as const,
};

/**
 * One cached list serves /movies, the "watched" marks on /search and the details page.
 * Mutations write their result into `watchedKeys.all` instead of refetching.
 */
export const watchedListQueryOptions = () =>
	queryOptions({
		queryKey: watchedKeys.all,
		queryFn: () => getWatchedListFn(),
	});
