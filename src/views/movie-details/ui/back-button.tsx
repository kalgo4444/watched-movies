'use client';

import { ArrowLeftIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button } from '@/shared/ui/button';

export function BackButton() {
	const router = useRouter();

	function handleClick() {
		// Opened directly (new tab): there is no page to go back to.
		if (window.history.length > 1) router.back();
		else router.push('/movies');
	}

	return (
		<Button
			variant='ghost'
			size='sm'
			className='self-start max-sm:h-10'
			onClick={handleClick}
		>
			<ArrowLeftIcon data-icon='inline-start' />
			Back
		</Button>
	);
}
