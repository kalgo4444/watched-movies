import { createFileRoute } from '@tanstack/react-router';
import { watchedListQueryOptions } from '@/entities/watched/api/watched';
import { MoviesListPage } from '@/pages/movies-list/movies-list-page';
import { MoviesListSkeleton } from '@/pages/movies-list/movies-list-skeleton';
import { pageTitle } from '@/shared/lib/page-title';

export const Route = createFileRoute('/_protected/movies/')({
	loader: ({ context }) =>
		context.queryClient.ensureQueryData(watchedListQueryOptions()),
	head: () => ({ meta: [{ title: pageTitle('My movies') }] }),
	pendingComponent: MoviesListSkeleton,
	component: MoviesListPage,
});
