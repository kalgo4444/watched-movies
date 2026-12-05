import { useCanGoBack, useRouter } from '@tanstack/react-router';
import { ArrowLeftIcon } from 'lucide-react';
import { Button } from '@/shared/ui/button';

export function BackButton() {
	const router = useRouter();
	const canGoBack = useCanGoBack();

	function handleClick() {
		// Opened directly (new tab): there is no page to go back to.
		if (canGoBack) {
			router.history.back();
		} else {
			void router.navigate({ to: '/movies' });
		}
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
