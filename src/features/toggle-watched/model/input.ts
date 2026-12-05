import { isValidTmdbId } from '@/entities/movie/model/tmdb-id';

export type AddWatchedInput = {
	tmdbId: number;
	/** "YYYY-MM-DD" */
	watchedAt: string;
	myRating: number | null;
};

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MS = 86_400_000;

/** A real calendar day, at most one day ahead of UTC to allow for time zones. */
function isValidWatchedAt(value: unknown): value is string {
	if (typeof value !== 'string' || !DATE_PATTERN.test(value)) {
		return false;
	}
	const date = new Date(`${value}T00:00:00Z`);
	if (Number.isNaN(date.getTime())) {
		return false;
	}
	if (date.toISOString().slice(0, 10) !== value) {
		return false;
	}
	return date.getTime() <= Date.now() + DAY_MS;
}

function isValidRating(value: unknown): value is number | null {
	if (value === null) {
		return true;
	}
	return (
		typeof value === 'number' &&
		Number.isInteger(value) &&
		value >= 1 &&
		value <= 10
	);
}

/** Server function arguments are attacker-controlled, so parse them from `unknown`. */
export function parseAddWatchedInput(input: unknown): AddWatchedInput | string {
	if (typeof input !== 'object' || input === null) {
		return 'Invalid input';
	}
	// oxlint-disable-next-line typescript/no-unsafe-type-assertion -- non-null object checked above, fields are validated below.
	const { tmdbId, watchedAt, myRating } = input as Record<string, unknown>;
	if (!isValidTmdbId(tmdbId)) {
		return 'Invalid movie id';
	}
	if (!isValidWatchedAt(watchedAt)) {
		return 'Invalid date';
	}
	if (!isValidRating(myRating)) {
		return 'Rating must be between 1 and 10';
	}
	return { tmdbId, watchedAt, myRating };
}
