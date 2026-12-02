import type { Metadata } from 'next';
import { SearchPage } from '@/views/search/search-page';

export const metadata: Metadata = { title: 'Search' };

export default function Page({ searchParams }: PageProps<'/search'>) {
	return <SearchPage searchParams={searchParams} />;
}
