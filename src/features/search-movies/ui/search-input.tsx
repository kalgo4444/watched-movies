import { useNavigate } from '@tanstack/react-router';
import { SearchIcon, XIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { MAX_QUERY_LENGTH } from '@/entities/movie/model/max-query-length';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';

const DEBOUNCE_MS = 400;

/** `query` is the `?q=` value; typing updates it after a debounce. */
export function SearchInput({ query }: { query: string }) {
	const navigate = useNavigate();
	const [value, setValue] = useState(query);

	const sentQuery = useRef(query);
	const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
	const inputRef = useRef<HTMLInputElement>(null);

	// The URL changed from outside (header link, back button): follow it.
	useEffect(() => {
		if (query === sentQuery.current) {
			return;
		}
		clearTimeout(timer.current);
		sentQuery.current = query;
		setValue(query);
	}, [query]);

	useEffect(() => () => clearTimeout(timer.current), []);

	function handleChange(nextValue: string) {
		setValue(nextValue);
		clearTimeout(timer.current);
		timer.current = setTimeout(() => {
			const q = nextValue.trim();
			sentQuery.current = q;
			void navigate({ to: '/search', search: q ? { q } : {}, replace: true });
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
				autoFocus={!query}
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
