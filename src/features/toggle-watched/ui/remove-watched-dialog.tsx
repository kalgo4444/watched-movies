'use client';

import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { Button } from '@/shared/ui/button';
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from '@/shared/ui/dialog';
import { removeWatched } from '../actions';

type RemoveWatchedDialogProps = {
	tmdbId: number;
	movieTitle: string;
};

export function RemoveWatchedDialog({
	tmdbId,
	movieTitle,
}: RemoveWatchedDialogProps) {
	const [open, setOpen] = useState(false);
	const [isPending, startTransition] = useTransition();

	function handleRemove() {
		startTransition(async () => {
			const result = await removeWatched(tmdbId);
			if (!result.ok) {
				toast.error(result.error);
				return;
			}
			toast.success(`"${movieTitle}" removed`);
			setOpen(false);
		});
	}

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger render={<Button size='sm' variant='outline' />}>
				Remove
			</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Remove from watched?</DialogTitle>
					<DialogDescription>
						Your watched date and rating for &ldquo;{movieTitle}&rdquo; will be
						deleted.
					</DialogDescription>
				</DialogHeader>
				<DialogFooter>
					<DialogClose render={<Button variant='outline' />}>
						Cancel
					</DialogClose>
					<Button
						variant='destructive'
						onClick={handleRemove}
						disabled={isPending}
					>
						{isPending ? 'Removing…' : 'Remove'}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
