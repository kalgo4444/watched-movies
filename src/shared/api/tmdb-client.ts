import 'server-only';
import axios, { AxiosError } from 'axios';
import { getTmdbApiKey } from '@/shared/config/env';

export const tmdbClient = axios.create({
	baseURL: 'https://api.themoviedb.org/3',
	timeout: 10_000,
	headers: { Authorization: `Bearer ${getTmdbApiKey()}` },
});

// A raw AxiosError carries the Authorization header; drop config/request so it can't reach logs.
tmdbClient.interceptors.response.use(undefined, (error: unknown) => {
	if (!axios.isAxiosError(error)) return Promise.reject(error);
	const safe = new AxiosError(
		`TMDB request failed: ${error.message}`,
		error.code,
	);
	safe.status = error.status;
	return Promise.reject(safe);
});
