import { StarIcon } from 'lucide-react';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getMovie } from '@/entities/movie/api/tmdb';
import { posterUrl, tmdbImageUrl } from '@/entities/movie/lib/image-url';
import { releaseYear } from '@/entities/movie/lib/release-year';
import { getWatchedByTmdbId } from '@/entities/watched/api/watched';
import { WatchedInfo } from '@/entities/watched/ui/watched-info';
import { WatchedButton } from '@/features/toggle-watched/ui/watched-button';
import { requireUser } from '@/shared/lib/supabase/require-user';
import { Badge } from '@/shared/ui/badge';
import { parseMovieId } from './model/movie-id';
import { BackButton } from './ui/back-button';

function formatRuntime(minutes: number | null): string | null {
	if (!minutes) return null;
	const hours = Math.floor(minutes / 60);
	return hours ? `${hours}h ${minutes % 60}m` : `${minutes}m`;
}

export async function MovieDetailsPage({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	const id = parseMovieId((await params).id);
	if (!id) notFound();

	await requireUser();
	const [movie, watched] = await Promise.all([
		getMovie(id),
		getWatchedByTmdbId(id),
	]);
	if (!movie) notFound();

	const backdrop = tmdbImageUrl(movie.backdrop_path, 'w1280');
	const meta = [releaseYear(movie.release_date), formatRuntime(movie.runtime)]
		.filter(Boolean)
		.join(' · ');

	return (
		<article className='flex flex-col gap-6'>
			<BackButton />
			{backdrop && (
				<div className='relative aspect-21/9 max-h-80 overflow-hidden rounded-xl bg-muted'>
					<Image
						src={backdrop}
						alt=''
						fill
						priority
						sizes='(min-width: 1152px) 1152px, 100vw'
						className='object-cover'
					/>
				</div>
			)}
			<div className='grid grid-cols-[7rem_1fr] gap-4 sm:grid-cols-[14rem_1fr] sm:grid-rows-[auto_1fr] sm:gap-x-6'>
				<div className='relative aspect-2/3 self-start overflow-hidden rounded-xl bg-muted sm:row-span-2'>
					<Image
						src={posterUrl(movie.poster_path, 'w500')}
						alt={movie.title}
						fill
						loading='eager'
						sizes='(min-width: 640px) 224px, 112px'
						className='object-cover'
					/>
				</div>
				<div className='flex flex-col gap-1 max-sm:self-center'>
					<h1 className='text-2xl font-semibold sm:text-3xl'>{movie.title}</h1>
					{meta && <p className='text-muted-foreground'>{meta}</p>}
				</div>
				<div className='col-span-2 flex flex-col gap-4 sm:col-span-1'>
					<div>
						<WatchedButton
							tmdbId={movie.id}
							movieTitle={movie.title}
							isWatched={watched !== null}
						/>
					</div>
					{movie.genres.length > 0 && (
						<div className='flex flex-wrap gap-2'>
							{movie.genres.map(genre => (
								<Badge key={genre.id} variant='secondary'>
									{genre.name}
								</Badge>
							))}
						</div>
					)}
					<p className='flex items-center gap-1 text-sm'>
						<StarIcon className='size-4' />
						TMDB rating:{' '}
						{movie.vote_average ? movie.vote_average.toFixed(1) : '—'}
					</p>
					{watched && (
						<WatchedInfo
							myRating={watched.my_rating}
							watchedAt={watched.watched_at}
						/>
					)}
					{movie.overview && <p className='max-w-prose'>{movie.overview}</p>}
				</div>
			</div>
		</article>
	);
}
