import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { toast } from 'sonner';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { removeWatched } from '../api/actions';
import { RemoveWatchedDialog } from './remove-watched-dialog';

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
vi.mock('../api/actions', () => ({ removeWatched: vi.fn() }));

describe('RemoveWatchedDialog', () => {
	afterEach(cleanup);

	it('shows a toast when the request never reaches the server', async () => {
		vi.mocked(removeWatched).mockRejectedValue(new TypeError('fetch failed'));
		render(<RemoveWatchedDialog tmdbId={550} movieTitle='Fight Club' />);

		fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
		const buttons = await screen.findAllByRole('button', { name: 'Remove' });
		fireEvent.click(buttons[buttons.length - 1] as HTMLElement);

		await vi.waitFor(() =>
			expect(toast.error).toHaveBeenCalledWith('Could not remove. Try again.'),
		);
	});
});
