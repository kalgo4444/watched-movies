import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { parseAddWatchedInput } from './input';

const valid = { tmdbId: 550, watchedAt: '2026-03-10', myRating: 8 };

describe('parseAddWatchedInput', () => {
	beforeEach(() => {
		vi.useFakeTimers({ now: new Date('2026-03-15T12:00:00Z') });
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('returns the parsed input', () => {
		expect(parseAddWatchedInput(valid)).toEqual(valid);
	});

	it('accepts a missing rating as null', () => {
		const input = { ...valid, myRating: null };
		expect(parseAddWatchedInput(input)).toEqual(input);
	});

	it('drops unknown fields', () => {
		expect(parseAddWatchedInput({ ...valid, user_id: 'x' })).toEqual(valid);
	});

	it.each([null, undefined, 'text', 42])('rejects non-object %s', input => {
		expect(parseAddWatchedInput(input)).toBe('Invalid input');
	});

	it.each([0, -1, 1.5, '550', 2_147_483_648])('rejects movie id %s', tmdbId => {
		expect(parseAddWatchedInput({ ...valid, tmdbId })).toBe('Invalid movie id');
	});

	it.each(['10.03.2026', '2026-02-30', '2026-13-01', '2026-03-17'])(
		'rejects date %s',
		watchedAt => {
			expect(parseAddWatchedInput({ ...valid, watchedAt })).toBe(
				'Invalid date',
			);
		},
	);

	it('allows one day ahead for time zones', () => {
		const input = { ...valid, watchedAt: '2026-03-16' };
		expect(parseAddWatchedInput(input)).toEqual(input);
	});

	it.each([0, 11, 7.5, '8', undefined])('rejects rating %s', myRating => {
		expect(parseAddWatchedInput({ ...valid, myRating })).toBe(
			'Rating must be between 1 and 10',
		);
	});
});
