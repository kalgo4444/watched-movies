const MAX_TMDB_ID = 2_147_483_647; // Postgres int

export function isValidTmdbId(id: unknown): id is number {
	return (
		typeof id === 'number' &&
		Number.isInteger(id) &&
		id > 0 &&
		id <= MAX_TMDB_ID
	);
}
