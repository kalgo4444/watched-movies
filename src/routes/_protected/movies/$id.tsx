import { createFileRoute, notFound } from '@tanstack/react-router';
import { movieQueryOptions } from '@/entities/movie/api/movie';
import { watchedListQueryOptions } from '@/entities/watched/api/watched';
import { parseMovieId } from '@/pages/movie-details/model/movie-id';
import { MovieDetailsPage } from '@/pages/movie-details/movie-details-page';
import { pageTitle } from '@/shared/lib/page-title';

export const Route = createFileRoute('/_protected/movies/$id')({
	// With defaultPreload 'intent', hovering a movie card warms this cache.
	loader: async ({ context, params }) => {
		const id = parseMovieId(params.id);
		if (!id) {
			throw notFound();
		}
		const [movie] = await Promise.all([
			context.queryClient.ensureQueryData(movieQueryOptions(id)),
			context.queryClient.ensureQueryData(watchedListQueryOptions()),
		]);
		if (!movie) {
			throw notFound();
		}
		return { id, title: movie.title };
	},
	head: ({ loaderData }) => ({
		meta: loaderData ? [{ title: pageTitle(loaderData.title) }] : [],
	}),
	component: MovieDetailsRoute,
});

function MovieDetailsRoute() {
	const { id } = Route.useLoaderData();
	return <MovieDetailsPage movieId={id} />;
}
