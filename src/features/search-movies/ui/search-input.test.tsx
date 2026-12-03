import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SearchInput } from './search-input';

const replace = vi.fn();
let searchParams = new URLSearchParams();

vi.mock('next/navigation', () => ({
	useRouter: () => ({ replace }),
	useSearchParams: () => searchParams,
}));

function getInput(): HTMLInputElement {
	return screen.getByRole<HTMLInputElement>('searchbox', {
		name: 'Search movies',
	});
}

function type(value: string) {
	fireEvent.change(getInput(), { target: { value } });
}

function wait(ms: number) {
	act(() => {
		vi.advanceTimersByTime(ms);
	});
}

describe('SearchInput', () => {
	beforeEach(() => {
		vi.useFakeTimers();
		replace.mockClear();
		searchParams = new URLSearchParams();
	});

	afterEach(() => {
		cleanup();
		vi.useRealTimers();
	});

	it('shows the query from the URL', () => {
		searchParams = new URLSearchParams({ q: 'dune' });
		render(<SearchInput />);
		expect(getInput().value).toBe('dune');
	});

	it('navigates once, after the debounce delay', () => {
		render(<SearchInput />);
		type('du');
		wait(200);
		type(' dune ');
		wait(399);
		expect(replace).not.toHaveBeenCalled();

		wait(1);
		expect(replace).toHaveBeenCalledExactlyOnceWith('/search?q=dune');
	});

	it('drops the query when the input is cleared', () => {
		searchParams = new URLSearchParams({ q: 'dune' });
		render(<SearchInput />);
		type('');
		wait(400);
		expect(replace).toHaveBeenCalledExactlyOnceWith('/search');
	});

	it('clears and refocuses the input with the clear button', () => {
		searchParams = new URLSearchParams({ q: 'dune' });
		render(<SearchInput />);
		fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));
		wait(400);
		expect(getInput().value).toBe('');
		expect(document.activeElement).toBe(getInput());
		expect(replace).toHaveBeenCalledExactlyOnceWith('/search');
	});

	it('follows a URL change and cancels the pending search', () => {
		const { rerender } = render(<SearchInput />);
		type('dune');
		searchParams = new URLSearchParams({ q: 'alien' });
		rerender(<SearchInput />);
		wait(400);
		expect(getInput().value).toBe('alien');
		expect(replace).not.toHaveBeenCalled();
	});
});
