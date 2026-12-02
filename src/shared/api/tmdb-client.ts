import 'server-only';
import axios, { AxiosError } from 'axios';
import { getTmdbApiKey, getTmdbBaseUrl } from '@/shared/config/env';

export const tmdbClient = axios.create({
	baseURL: getTmdbBaseUrl(),
	timeout: 10_000,
});

// Read the key per request: the Docker build imports this module without it.
tmdbClient.interceptors.request.use(config => {
	config.headers.Authorization = `Bearer ${getTmdbApiKey()}`;
	return config;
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
