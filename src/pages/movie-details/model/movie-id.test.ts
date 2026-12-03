import { describe, expect, it } from 'vitest';
import { parseMovieId } from './movie-id';

describe('parseMovieId', () => {
	it('accepts a positive integer', () => {
		expect(parseMovieId('550')).toBe(550);
	});

	it.each(['99999999999', '1e3', '0x10', ' 5 ', '0', '-1', 'abc', ''])(
		'rejects %j',
		raw => {
			expect(parseMovieId(raw)).toBeNull();
		},
	);
});
