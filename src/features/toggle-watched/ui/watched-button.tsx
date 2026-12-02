import { CheckIcon } from 'lucide-react';
import { Badge } from '@/shared/ui/badge';
import { RemoveWatchedDialog } from './remove-watched-dialog';
import { WatchedDialog } from './watched-dialog';

type WatchedButtonProps = {
	tmdbId: number;
	movieTitle: string;
	isWatched: boolean;
};

export function WatchedButton({
	tmdbId,
	movieTitle,
	isWatched,
}: WatchedButtonProps) {
	if (!isWatched) {
		return <WatchedDialog tmdbId={tmdbId} movieTitle={movieTitle} />;
	}

	return (
		<div className='flex flex-wrap items-center gap-2'>
			<Badge variant='secondary'>
				<CheckIcon data-icon='inline-start' />
				Watched
			</Badge>
			<RemoveWatchedDialog tmdbId={tmdbId} movieTitle={movieTitle} />
		</div>
	);
}
