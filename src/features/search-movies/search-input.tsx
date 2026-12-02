'use client';

import { SearchIcon } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Input } from '@/shared/ui/input';
import { MAX_QUERY_LENGTH } from './max-query-length';

const DEBOUNCE_MS = 400;

export function SearchInput() {
	const router = useRouter();
	const searchParams = useSearchParams();
	const currentQuery = searchParams.get('q') ?? '';
	const [value, setValue] = useState(currentQuery);

	useEffect(() => {
		const query = value.trim();
		if (query === currentQuery) return;
		const timer = setTimeout(() => {
			router.replace(
				query ? `/search?q=${encodeURIComponent(query)}` : '/search',
			);
		}, DEBOUNCE_MS);
		return () => clearTimeout(timer);
	}, [value, currentQuery, router]);

	return (
		<div className='relative'>
			<SearchIcon className='pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground' />
			<Input
				type='search'
				value={value}
				onChange={e => setValue(e.target.value)}
				placeholder='Search movies…'
				aria-label='Search movies'
				className='pl-9'
				autoFocus
				maxLength={MAX_QUERY_LENGTH}
			/>
		</div>
	);
}
