import { StarIcon } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Badge } from '@/shared/ui/badge';
import { Skeleton } from '@/shared/ui/skeleton';
import { posterUrl } from '../lib/image-url';
import { releaseYear } from '../lib/release-year';

type MovieCardProps = {
	tmdbId: number;
	title: string;
	posterPath: string | null;
	releaseDate: string | null;
	voteAverage: number | null;
	/** Load the poster immediately (above-the-fold cards). */
	eager?: boolean;
	/** Extra info under the title (e.g. my rating + watched date). */
	details?: ReactNode;
	/** Interactive element rendered outside the link (e.g. WatchedButton). */
	action?: ReactNode;
};

export function MovieCard({
	tmdbId,
	title,
	posterPath,
	releaseDate,
	voteAverage,
	eager = false,
	details,
	action,
}: MovieCardProps) {
	const year = releaseYear(releaseDate);

	return (
		<article className='flex h-full flex-col overflow-hidden rounded-xl border bg-card'>
			<Link href={`/movies/${tmdbId}`} className='group flex flex-1 flex-col'>
				<div className='relative aspect-2/3 bg-muted'>
					<Image
						src={posterUrl(posterPath)}
						alt={title}
						fill
						loading={eager ? 'eager' : 'lazy'}
						sizes='(min-width: 1152px) 220px, (min-width: 1024px) 20vw, (min-width: 768px) 25vw, (min-width: 640px) 33vw, 50vw'
						className='object-cover transition-opacity group-hover:opacity-90'
					/>
					{voteAverage ? (
						<Badge className='absolute top-2 left-2 gap-1' title='TMDB rating'>
							<StarIcon data-icon='inline-start' />
							TMDB {voteAverage.toFixed(1)}
						</Badge>
					) : null}
				</div>
				<div className='flex flex-col gap-1 p-3'>
					<h3 className='line-clamp-2 text-sm font-medium'>{title}</h3>
					{year && (
						<span className='text-xs text-muted-foreground'>{year}</span>
					)}
					{details}
				</div>
			</Link>
			{action && <div className='px-3 pb-3'>{action}</div>}
		</article>
	);
}

export type MovieCardSkeletonProps = {
	/** Placeholder under the year, like MovieCard `details`. */
	details?: ReactNode;
	/** Placeholder at the bottom, like MovieCard `action`. */
	action?: ReactNode;
};

/** Mirrors the layout of MovieCard. */
export function MovieCardSkeleton({ details, action }: MovieCardSkeletonProps) {
	return (
		<div className='flex h-full flex-col overflow-hidden rounded-xl border bg-card'>
			<Skeleton className='aspect-2/3 w-full rounded-none' />
			<div className='flex flex-1 flex-col gap-1 p-3'>
				<Skeleton className='my-0.5 h-4 w-3/4' />
				<Skeleton className='my-0.5 h-3 w-10' />
				{details}
			</div>
			{action && <div className='px-3 pb-3'>{action}</div>}
		</div>
	);
}
