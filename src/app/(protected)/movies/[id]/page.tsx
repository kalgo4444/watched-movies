import { MovieDetailsPage } from '@/views/movie-details/movie-details-page';
import { getMovieMetadata } from '@/views/movie-details/movie-metadata';

export function generateMetadata({ params }: PageProps<'/movies/[id]'>) {
	return getMovieMetadata(params);
}

export default function Page({ params }: PageProps<'/movies/[id]'>) {
	return <MovieDetailsPage params={params} />;
}
