import { lazy, Suspense, useState } from 'react';
import { Button } from '@/shared/ui/button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from '@/shared/ui/dialog';
import { Skeleton } from '@/shared/ui/skeleton';

const loadWatchedForm = () => import('./watched-form');
const WatchedForm = lazy(() =>
	loadWatchedForm().then(module => ({ default: module.WatchedForm })),
);

/** Same height as WatchedForm, so the dialog doesn't jump when it loads. */
const formSkeleton = (
	<div className='flex flex-col gap-4'>
		<Skeleton className='h-[3.75rem] w-full' />
		<Skeleton className='h-[4.25rem] w-full max-sm:h-[7.5rem]' />
		<Skeleton className='h-8 w-16 self-end' />
	</div>
);

type WatchedDialogProps = {
	tmdbId: number;
	movieTitle: string;
};

export function WatchedDialog({ tmdbId, movieTitle }: WatchedDialogProps) {
	const [open, setOpen] = useState(false);

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger
				// Start loading the form before the click, so it's usually ready on open.
				onPointerEnter={() => void loadWatchedForm()}
				onFocus={() => void loadWatchedForm()}
				render={<Button size='sm' className='max-sm:h-10' />}
			>
				Mark as watched
			</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Mark as watched</DialogTitle>
					<DialogDescription>{movieTitle}</DialogDescription>
				</DialogHeader>
				<Suspense fallback={formSkeleton}>
					<WatchedForm
						tmdbId={tmdbId}
						movieTitle={movieTitle}
						onSaved={() => setOpen(false)}
					/>
				</Suspense>
			</DialogContent>
		</Dialog>
	);
}
