'use client';

import { SearchIcon, XIcon } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { MAX_QUERY_LENGTH } from '../model/max-query-length';

const DEBOUNCE_MS = 400;

export function SearchInput() {
	const router = useRouter();
	const searchParams = useSearchParams();
	const currentQuery = searchParams.get('q') ?? '';
	const [value, setValue] = useState(currentQuery);

	const sentQuery = useRef(currentQuery);
	const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
	const inputRef = useRef<HTMLInputElement>(null);

	// The URL changed from outside (header link, back button): follow it.
	useEffect(() => {
		if (currentQuery === sentQuery.current) return;
		clearTimeout(timer.current);
		sentQuery.current = currentQuery;
		setValue(currentQuery);
	}, [currentQuery]);

	useEffect(() => () => clearTimeout(timer.current), []);

	// Navigate from the event, not an effect: Cache Components keeps this state and replays effects.
	function handleChange(nextValue: string) {
		setValue(nextValue);
		clearTimeout(timer.current);
		timer.current = setTimeout(() => {
			const query = nextValue.trim();
			sentQuery.current = query;
			router.replace(
				query ? `/search?q=${encodeURIComponent(query)}` : '/search',
			);
		}, DEBOUNCE_MS);
	}

	function handleClear() {
		handleChange('');
		inputRef.current?.focus();
	}

	return (
		<div className='relative'>
			<SearchIcon className='pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground' />
			<Input
				ref={inputRef}
				type='search'
				value={value}
				onChange={e => handleChange(e.target.value)}
				placeholder='Search movies…'
				aria-label='Search movies'
				className='px-9 max-sm:pr-11 [&::-webkit-search-cancel-button]:appearance-none'
				// On phones the keyboard would cover existing results.
				autoFocus={!currentQuery}
				maxLength={MAX_QUERY_LENGTH}
			/>
			{value && (
				<Button
					variant='ghost'
					size='icon-sm'
					aria-label='Clear search'
					className='absolute top-1/2 right-0.5 -translate-y-1/2 active:not-aria-[haspopup]:-translate-y-1/2 max-sm:size-9'
					onClick={handleClear}
				>
					<XIcon />
				</Button>
			)}
		</div>
	);
}
