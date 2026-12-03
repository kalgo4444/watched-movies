import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SearchInput } from './search-input';

const navigate = vi.fn();

vi.mock('@tanstack/react-router', () => ({ useNavigate: () => navigate }));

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

function searchFor(search: { q?: string }) {
	return { to: '/search', search, replace: true };
}

describe('SearchInput', () => {
	beforeEach(() => {
		vi.useFakeTimers();
		navigate.mockClear();
	});

	afterEach(() => {
		cleanup();
		vi.useRealTimers();
	});

	it('shows the query from the URL', () => {
		render(<SearchInput query='dune' />);
		expect(getInput().value).toBe('dune');
	});

	it('navigates once, after the debounce delay', () => {
		render(<SearchInput query='' />);
		type('du');
		wait(200);
		type(' dune ');
		wait(399);
		expect(navigate).not.toHaveBeenCalled();

		wait(1);
		expect(navigate).toHaveBeenCalledExactlyOnceWith(searchFor({ q: 'dune' }));
	});

	it('drops the query when the input is cleared', () => {
		render(<SearchInput query='dune' />);
		type('');
		wait(400);
		expect(navigate).toHaveBeenCalledExactlyOnceWith(searchFor({}));
	});

	it('clears and refocuses the input with the clear button', () => {
		render(<SearchInput query='dune' />);
		fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));
		wait(400);
		expect(getInput().value).toBe('');
		expect(document.activeElement).toBe(getInput());
		expect(navigate).toHaveBeenCalledExactlyOnceWith(searchFor({}));
	});

	it('follows a URL change and cancels the pending search', () => {
		const { rerender } = render(<SearchInput query='' />);
		type('dune');
		rerender(<SearchInput query='alien' />);
		wait(400);
		expect(getInput().value).toBe('alien');
		expect(navigate).not.toHaveBeenCalled();
	});
});
