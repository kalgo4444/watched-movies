import type { Metadata } from 'next';
import { getMovie } from '@/entities/movie/api/tmdb';
import { requireUser } from '@/shared/lib/supabase/require-user';
import { parseMovieId } from '../model/movie-id';

export async function getMovieMetadata(
	params: Promise<{ id: string }>,
): Promise<Metadata> {
	const id = parseMovieId((await params).id);
	if (!id) return {};
	await requireUser();
	const movie = await getMovie(id);
	return movie ? { title: movie.title } : {};
}
