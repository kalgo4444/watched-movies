import { useNavigate } from '@tanstack/react-router';
import { format } from 'date-fns';
import { CalendarIcon } from 'lucide-react';
import { useId, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/shared/ui/button';
import { Calendar } from '@/shared/ui/calendar';
import { DialogFooter } from '@/shared/ui/dialog';
import { Label } from '@/shared/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/popover';
import { useAddWatched } from '../model/use-watched-mutations';
import { RatingPicker } from './rating-picker';

type WatchedFormProps = {
	tmdbId: number;
	movieTitle: string;
	onSaved: () => void;
};

/** Loaded lazily by WatchedDialog: the calendar is the heaviest part of the page. */
export function WatchedForm({ tmdbId, movieTitle, onSaved }: WatchedFormProps) {
	const navigate = useNavigate();
	const id = useId();
	const dateLabelId = `${id}-date-label`;
	const dateId = `${id}-date`;
	const [dateOpen, setDateOpen] = useState(false);
	// Mounts only on the client when the dialog opens, so "today" is safe here.
	const [today] = useState(() => new Date());
	const [watchedAt, setWatchedAt] = useState(today);
	const [rating, setRating] = useState<number | null>(null);
	const addWatched = useAddWatched();

	function handleDateSelect(date: Date) {
		setWatchedAt(date);
		setDateOpen(false);
	}

	function handleSubmit() {
		addWatched.mutate(
			{
				tmdbId,
				watchedAt: format(watchedAt, 'yyyy-MM-dd'),
				myRating: rating,
			},
			{
				onSuccess: result => {
					if (!result.ok) {
						toast.error(result.error);
						return;
					}
					toast.success(`"${movieTitle}" marked as watched`, {
						action: {
							label: 'View list',
							onClick: () => void navigate({ to: '/movies' }),
						},
					});
					onSaved();
				},
				onError: () => toast.error('Could not save. Try again.'),
			},
		);
	}

	return (
		<>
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
							{format(watchedAt, 'd MMM yyyy')}
						</PopoverTrigger>
						<PopoverContent className='w-auto p-0' align='start'>
							<Calendar
								mode='single'
								required
								defaultMonth={watchedAt}
								selected={watchedAt}
								onSelect={handleDateSelect}
								disabled={{ after: today }}
							/>
						</PopoverContent>
					</Popover>
				</div>
				<RatingPicker value={rating} onChange={setRating} />
			</div>
			<DialogFooter>
				<Button onClick={handleSubmit} disabled={addWatched.isPending}>
					{addWatched.isPending ? 'Saving…' : 'Save'}
				</Button>
			</DialogFooter>
		</>
	);
}
