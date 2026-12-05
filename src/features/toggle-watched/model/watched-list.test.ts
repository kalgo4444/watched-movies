import { describe, expect, it } from 'vitest';
import type { WatchedMovie } from '@/entities/watched/model/types';
import { insertWatched, removeWatched } from './watched-list';

function row(tmdbId: number, watchedAt: string): WatchedMovie {
	return {
		id: String(tmdbId),
		tmdb_id: tmdbId,
		title: `Movie ${tmdbId}`,
		poster_path: null,
		release_date: null,
		vote_average: null,
		my_rating: null,
		watched_at: watchedAt,
		created_at: '2026-01-01T00:00:00Z',
	};
}

const ids = (list: Array<WatchedMovie>) => list.map(item => item.tmdb_id);

describe('insertWatched', () => {
	const list = [row(1, '2026-03-01'), row(2, '2026-02-01')];

	it('puts a newer date first', () => {
		expect(ids(insertWatched(list, row(3, '2026-04-01')))).toEqual([3, 1, 2]);
	});

	it('puts a new row before rows with the same date', () => {
		expect(ids(insertWatched(list, row(3, '2026-02-01')))).toEqual([1, 3, 2]);
	});

	it('appends the oldest date', () => {
		expect(ids(insertWatched(list, row(3, '2026-01-01')))).toEqual([1, 2, 3]);
	});

	it('inserts into an empty list', () => {
		expect(ids(insertWatched([], row(3, '2026-01-01')))).toEqual([3]);
	});
});

describe('removeWatched', () => {
	it('drops the movie by TMDB id', () => {
		const list = [row(1, '2026-03-01'), row(2, '2026-02-01')];
		expect(ids(removeWatched(list, 1))).toEqual([2]);
	});
});
