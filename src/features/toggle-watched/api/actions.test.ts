// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { getMovie } from '@/entities/movie/api/tmdb';
import { addWatched } from './actions';

vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));
vi.mock('@/entities/movie/api/tmdb', () => ({ getMovie: vi.fn() }));
vi.mock('@/shared/lib/supabase/server', () => ({
	getSignedInClient: async () => ({}),
}));

describe('addWatched', () => {
	it('returns an error result when TMDB fails', async () => {
		vi.mocked(getMovie).mockRejectedValue(new Error('TMDB down'));
		vi.spyOn(console, 'error').mockImplementation(() => {});

		const result = await addWatched({
			tmdbId: 550,
			watchedAt: '2020-01-01',
			myRating: null,
		});

		expect(result).toEqual({ ok: false, error: 'Could not save. Try again.' });
	});
});
