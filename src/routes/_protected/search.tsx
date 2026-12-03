import { createFileRoute } from '@tanstack/react-router';
import { MAX_QUERY_LENGTH } from '@/entities/movie/model/max-query-length';
import { watchedListQueryOptions } from '@/entities/watched/api/watched';
import { searchMoviesQueryOptions } from '@/features/search-movies/api/search-query';
import { SearchPage } from '@/pages/search/search-page';
import { pageTitle } from '@/shared/lib/page-title';

type SearchParams = { q?: string };

export const Route = createFileRoute('/_protected/search')({
	validateSearch: (search: Record<string, unknown>): SearchParams => {
		const q =
			typeof search.q === 'string'
				? search.q.trim().slice(0, MAX_QUERY_LENGTH)
				: '';
		return q ? { q } : {};
	},
	loaderDeps: ({ search }) => ({ q: search.q }),
	loader: ({ context, deps }) => {
		// Not awaited: the page shows its skeleton while results stream in.
		if (deps.q) {
			void context.queryClient.prefetchInfiniteQuery(
				searchMoviesQueryOptions(deps.q),
			);
		}
		return context.queryClient.ensureQueryData(watchedListQueryOptions());
	},
	head: () => ({ meta: [{ title: pageTitle('Search') }] }),
	component: SearchRoute,
});

function SearchRoute() {
	const { q } = Route.useSearch();
	return <SearchPage query={q ?? ''} />;
}
