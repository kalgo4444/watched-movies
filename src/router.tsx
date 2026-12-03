import { QueryClient } from '@tanstack/react-query';
import { createRouter as createTanStackRouter } from '@tanstack/react-router';
import { setupRouterSsrQueryIntegration } from '@tanstack/react-router-ssr-query';
import { ErrorPage } from '@/pages/error/error-page';
import { NotFoundPage } from '@/pages/not-found/not-found-page';
import { routeTree } from './routeTree.gen';

export function getRouter() {
	// One QueryClient per router (= per SSR request), so users never share a cache.
	const queryClient = new QueryClient({
		defaultOptions: {
			queries: {
				staleTime: 5 * 60_000,
				// Browser only: on the server a finite gcTime keeps each request's cache in memory.
				gcTime: typeof window === 'undefined' ? Infinity : 24 * 60 * 60_000,
			},
		},
	});

	const router = createTanStackRouter({
		routeTree,
		context: { queryClient },
		scrollRestoration: true,
		defaultPreload: 'intent',
		// Query decides freshness, so the router always calls loaders.
		defaultPreloadStaleTime: 0,
		defaultErrorComponent: ErrorPage,
		defaultNotFoundComponent: NotFoundPage,
	});

	// Provides QueryClientProvider, SSR dehydrate/hydrate and redirect handling.
	setupRouterSsrQueryIntegration({ router, queryClient });

	return router;
}

declare module '@tanstack/react-router' {
	interface Register {
		router: ReturnType<typeof getRouter>;
	}
}
