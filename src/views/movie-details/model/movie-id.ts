import { isValidTmdbId } from '@/features/toggle-watched/model/input';

export function parseMovieId(raw: string): number | null {
	// Digits only: Number() also accepts "1e3", "0x10" and padded strings.
	const id = Number(raw);
	return /^\d+$/.test(raw) && isValidTmdbId(id) ? id : null;
}
