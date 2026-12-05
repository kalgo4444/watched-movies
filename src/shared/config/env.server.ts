// Read env per request, not at module load (TanStack Start: env may not exist yet at import time).

function required(name: string): string {
	const value = process.env[name];
	if (!value) {
		throw new Error(`Missing env variable: ${name}`);
	}
	return value;
}

// Names kept from the Next.js version so the existing .env works. Vite exposes only VITE_* to the browser.
export function getSupabaseEnv() {
	return {
		url: required('NEXT_PUBLIC_SUPABASE_URL'),
		publishableKey: required('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY'),
	};
}

export function getTmdbBaseUrl(): string {
	return process.env.TMDB_BASE_URL || 'https://api.themoviedb.org/3';
}

/** v4 Read Access Token, sent as Bearer. */
export function getTmdbApiKey(): string {
	return required('TMDB_API_KEY');
}
