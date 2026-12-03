import { Link } from '@tanstack/react-router';
import { buttonVariants } from '@/shared/ui/button';

export function NotFoundPage() {
	return (
		<section className='flex flex-1 flex-col items-center justify-center gap-4 px-4 py-16 text-center'>
			<h1 className='text-2xl font-semibold'>Page not found</h1>
			<p className='text-muted-foreground'>
				This page or movie doesn&apos;t exist.
			</p>
			<Link to='/movies' className={buttonVariants()}>
				Go to my movies
			</Link>
		</section>
	);
}
