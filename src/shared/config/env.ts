function required(name: string, value: string | undefined): string {
	if (!value) throw new Error(`Missing env variable: ${name}`);
	return value;
}

// NEXT_PUBLIC_* must be read with literal `process.env.X` so Next can inline them in the client bundle.
export const env = {
	supabaseUrl: required(
		'NEXT_PUBLIC_SUPABASE_URL',
		process.env.NEXT_PUBLIC_SUPABASE_URL,
	),
	supabasePublishableKey: required(
		'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
		process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
	),
};

export function getTmdbBaseUrl(): string {
	return process.env.TMDB_BASE_URL || 'https://api.themoviedb.org/3';
}

export function getTmdbApiKey(): string {
	return required('TMDB_API_KEY', process.env.TMDB_API_KEY);
}
