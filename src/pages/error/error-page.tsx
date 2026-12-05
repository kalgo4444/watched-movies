import { useRouter } from '@tanstack/react-router';
import type { ErrorComponentProps } from '@tanstack/react-router';
import { useEffect } from 'react';
import { Button } from '@/shared/ui/button';

export function ErrorPage({ error, reset }: ErrorComponentProps) {
	const router = useRouter();

	useEffect(() => {
		console.error(error);
	}, [error]);

	function handleRetry() {
		reset();
		// Re-runs loaders, which refetch failed queries.
		void router.invalidate();
	}

	return (
		<div className='flex flex-col items-center gap-4 py-16 text-center'>
			<h2 className='text-xl font-semibold'>Something went wrong</h2>
			<p className='text-muted-foreground'>Please try again.</p>
			<Button onClick={handleRetry}>Try again</Button>
		</div>
	);
}
