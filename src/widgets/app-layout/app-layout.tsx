import type { ReactNode } from 'react';
import { Header } from '@/widgets/header/header';

type AppLayoutProps = { email: string | null; children: ReactNode };

export function AppLayout({ email, children }: AppLayoutProps) {
	return (
		<>
			<Header email={email} />
			<main className='mx-auto w-full max-w-6xl flex-1 px-4 py-6'>
				{children}
			</main>
			<footer className='border-t py-4 text-center text-xs text-muted-foreground'>
				This product uses the TMDB API but is not endorsed or certified by{' '}
				<a
					href='https://www.themoviedb.org'
					target='_blank'
					rel='noreferrer'
					className='underline'
				>
					TMDB
				</a>
				.
			</footer>
		</>
	);
}
