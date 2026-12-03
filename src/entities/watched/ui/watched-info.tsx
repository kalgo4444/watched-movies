import { format, parseISO } from 'date-fns';
import { StarIcon } from 'lucide-react';

type WatchedInfoProps = { myRating: number | null; watchedAt: string };

export function WatchedInfo({ myRating, watchedAt }: WatchedInfoProps) {
	return (
		<div className='flex flex-col gap-0.5 text-sm'>
			<span className='flex items-center gap-1 font-medium'>
				<StarIcon className='size-4 fill-current' />
				My rating: {myRating ? `${myRating}/10` : '—'}
			</span>
			<span className='text-muted-foreground'>
				Watched: {format(parseISO(watchedAt), 'd MMM yyyy')}
			</span>
		</div>
	);
}
