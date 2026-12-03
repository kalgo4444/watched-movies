import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { AuthResult } from '../api/auth';
import { AuthForm } from './auth-form';

vi.mock('@tanstack/react-router', () => ({
	Link: ({ to, children }: { to: string; children: ReactNode }) => (
		<a href={to}>{children}</a>
	),
}));

function renderForm(submit: () => Promise<AuthResult>, onSuccess = vi.fn()) {
	const queryClient = new QueryClient({
		defaultOptions: { mutations: { retry: false } },
	});
	render(
		<QueryClientProvider client={queryClient}>
			<AuthForm
				title='Log in'
				description='d'
				submitLabel='Log in'
				submit={submit}
				onSuccess={onSuccess}
				passwordAutoComplete='current-password'
				alternate={{ text: 't', to: '/register', label: 'Register' }}
			/>
		</QueryClientProvider>,
	);
	const email = screen.getByLabelText<HTMLInputElement>('Email');
	fireEvent.change(email, { target: { value: 'a@example.com' } });
	fireEvent.change(screen.getByLabelText('Password'), {
		target: { value: 'password123' },
	});
	fireEvent.click(screen.getByRole('button', { name: 'Log in' }));
	return { email, onSuccess };
}

describe('AuthForm', () => {
	afterEach(cleanup);

	it('shows an error and keeps the input when the request fails', async () => {
		const { email, onSuccess } = renderForm(() =>
			Promise.reject(new TypeError('fetch failed')),
		);

		const alert = await screen.findByRole('alert');
		expect(alert.textContent).toBe('Something went wrong. Try again.');
		expect(email.value).toBe('a@example.com');
		expect(onSuccess).not.toHaveBeenCalled();
	});

	it('shows the server error and keeps the input', async () => {
		const { email, onSuccess } = renderForm(async () => ({
			error: 'Invalid email or password',
			message: null,
		}));

		const alert = await screen.findByRole('alert');
		expect(alert.textContent).toBe('Invalid email or password');
		expect(email.value).toBe('a@example.com');
		expect(onSuccess).not.toHaveBeenCalled();
	});

	it('clears the fields and reports success on a message', async () => {
		const result = { error: null, message: 'Account created.' };
		const { email, onSuccess } = renderForm(async () => result);

		expect((await screen.findByRole('status')).textContent).toBe(
			'Account created.',
		);
		expect(email.value).toBe('');
		expect(onSuccess).toHaveBeenCalledWith(result);
	});
});
