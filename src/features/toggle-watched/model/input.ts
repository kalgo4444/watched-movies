export type AddWatchedInput = {
	tmdbId: number;
	/** "YYYY-MM-DD" */
	watchedAt: string;
	myRating: number | null;
};

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MAX_TMDB_ID = 2_147_483_647; // Postgres int
const DAY_MS = 86_400_000;

export function isValidTmdbId(id: unknown): id is number {
	return (
		typeof id === 'number' &&
		Number.isInteger(id) &&
		id > 0 &&
		id <= MAX_TMDB_ID
	);
}

/** A real calendar day, at most one day ahead of UTC to allow for time zones. */
function isValidWatchedAt(value: unknown): value is string {
	if (typeof value !== 'string' || !DATE_PATTERN.test(value)) return false;
	const date = new Date(`${value}T00:00:00Z`);
	if (Number.isNaN(date.getTime())) return false;
	if (date.toISOString().slice(0, 10) !== value) return false;
	return date.getTime() <= Date.now() + DAY_MS;
}

function isValidRating(value: unknown): value is number | null {
	if (value === null) return true;
	return (
		typeof value === 'number' &&
		Number.isInteger(value) &&
		value >= 1 &&
		value <= 10
	);
}

/** Server Action arguments are attacker-controlled, so parse them from `unknown`. */
export function parseAddWatchedInput(input: unknown): AddWatchedInput | string {
	if (typeof input !== 'object' || input === null) return 'Invalid input';
	const { tmdbId, watchedAt, myRating } = input as Record<string, unknown>;
	if (!isValidTmdbId(tmdbId)) return 'Invalid movie id';
	if (!isValidWatchedAt(watchedAt)) return 'Invalid date';
	if (!isValidRating(myRating)) return 'Rating must be between 1 and 10';
	return { tmdbId, watchedAt, myRating };
}
