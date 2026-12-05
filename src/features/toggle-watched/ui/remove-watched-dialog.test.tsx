import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { toast } from 'sonner';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { removeWatchedFn } from '../api/watched-actions';
import { RemoveWatchedDialog } from './remove-watched-dialog';

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
vi.mock('../api/watched-actions', () => ({ removeWatchedFn: vi.fn() }));
vi.mock('@/entities/watched/api/watched', () => ({
	watchedKeys: { all: ['watched'] },
}));

function renderAndConfirm() {
	const queryClient = new QueryClient({
		defaultOptions: { mutations: { retry: false } },
	});
	queryClient.setQueryData(['watched'], [{ tmdb_id: 550 }, { tmdb_id: 13 }]);
	render(
		<QueryClientProvider client={queryClient}>
			<RemoveWatchedDialog tmdbId={550} movieTitle='Fight Club' />
		</QueryClientProvider>,
	);
	fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
	return {
		cachedIds: () =>
			queryClient
				.getQueryData<Array<{ tmdb_id: number }>>(['watched'])
				?.map(item => item.tmdb_id),
	};
}

async function confirm() {
	const buttons = await screen.findAllByRole('button', { name: 'Remove' });
	// oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the test knows the element type.
	fireEvent.click(buttons.at(-1) as HTMLElement);
}

describe('RemoveWatchedDialog', () => {
	afterEach(() => {
		cleanup();
		vi.clearAllMocks();
	});

	it('shows a toast when the request never reaches the server', async () => {
		vi.mocked(removeWatchedFn).mockRejectedValue(new TypeError('fetch failed'));
		const { cachedIds } = renderAndConfirm();
		await confirm();

		await vi.waitFor(() =>
			expect(toast.error).toHaveBeenCalledWith('Could not remove. Try again.'),
		);
		expect(cachedIds()).toEqual([550, 13]);
	});

	it('removes the movie from the cached watched list', async () => {
		vi.mocked(removeWatchedFn).mockResolvedValue({ ok: true });
		const { cachedIds } = renderAndConfirm();
		await confirm();

		await vi.waitFor(() =>
			expect(toast.success).toHaveBeenCalledWith('"Fight Club" removed'),
		);
		expect(removeWatchedFn).toHaveBeenCalledWith({ data: 550 });
		expect(cachedIds()).toEqual([13]);
	});
});
