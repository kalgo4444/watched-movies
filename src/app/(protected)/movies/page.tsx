import type { Metadata } from 'next';
import { MoviesListPage } from '@/views/movies-list/movies-list-page';

export const metadata: Metadata = { title: 'My movies' };

export default function Page() {
	return <MoviesListPage />;
}
