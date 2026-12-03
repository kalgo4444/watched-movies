'use client';

import { format } from 'date-fns';
import { CalendarIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useId, useState, useTransition } from 'react';
import { toast } from 'sonner';
import { Button } from '@/shared/ui/button';
import { Calendar } from '@/shared/ui/calendar';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from '@/shared/ui/dialog';
import { Label } from '@/shared/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/popover';
import { type ActionResult, addWatched } from '../api/actions';
import { RatingPicker } from './rating-picker';

type WatchedDialogProps = {
	tmdbId: number;
	movieTitle: string;
};

export function WatchedDialog({ tmdbId, movieTitle }: WatchedDialogProps) {
	const router = useRouter();
	const id = useId();
	const dateLabelId = `${id}-date-label`;
	const dateId = `${id}-date`;
	const [open, setOpen] = useState(false);
	const [dateOpen, setDateOpen] = useState(false);
	const [watchedAt, setWatchedAt] = useState<Date | undefined>();
	const [rating, setRating] = useState<number | null>(null);
	const [isPending, startTransition] = useTransition();

	function handleOpenChange(nextOpen: boolean) {
		if (nextOpen) {
			// Set "today" on open, not during render (keeps prerender deterministic).
			setWatchedAt(new Date());
			setRating(null);
		}
		setOpen(nextOpen);
	}

	function handleDateSelect(date: Date) {
		setWatchedAt(date);
		setDateOpen(false);
	}

	function handleSubmit() {
		if (!watchedAt) return;
		startTransition(async () => {
			const result = await addWatched({
				tmdbId,
				watchedAt: format(watchedAt, 'yyyy-MM-dd'),
				myRating: rating,
			}).catch((): ActionResult => ({
				ok: false,
				error: 'Could not save. Try again.',
			}));
			if (!result.ok) {
				toast.error(result.error);
				return;
			}
			toast.success(`"${movieTitle}" marked as watched`, {
				action: { label: 'View list', onClick: () => router.push('/movies') },
			});
			setOpen(false);
		});
	}

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogTrigger render={<Button size='sm' className='max-sm:h-10' />}>
				Mark as watched
			</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Mark as watched</DialogTitle>
					<DialogDescription>{movieTitle}</DialogDescription>
				</DialogHeader>
				<div className='flex flex-col gap-4'>
					<div className='flex flex-col gap-2'>
						<Label id={dateLabelId} htmlFor={dateId}>
							Watched on
						</Label>
						<Popover open={dateOpen} onOpenChange={setDateOpen}>
							<PopoverTrigger
								id={dateId}
								aria-labelledby={`${dateLabelId} ${dateId}`}
								render={<Button variant='outline' className='justify-start' />}
							>
								<CalendarIcon data-icon='inline-start' />
								{watchedAt ? format(watchedAt, 'd MMM yyyy') : 'Pick a date'}
							</PopoverTrigger>
							<PopoverContent className='w-auto p-0' align='start'>
								<Calendar
									mode='single'
									required
									defaultMonth={watchedAt}
									selected={watchedAt}
									onSelect={handleDateSelect}
									disabled={{ after: new Date() }}
								/>
							</PopoverContent>
						</Popover>
					</div>
					<RatingPicker value={rating} onChange={setRating} />
				</div>
				<DialogFooter>
					<Button onClick={handleSubmit} disabled={isPending || !watchedAt}>
						{isPending ? 'Saving…' : 'Save'}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
