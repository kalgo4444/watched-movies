import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthForm } from './auth-form';

describe('AuthForm', () => {
	afterEach(cleanup);

	it('shows an error and keeps the input when the request fails', async () => {
		render(
			<AuthForm
				title='Log in'
				description='d'
				submitLabel='Log in'
				action={vi.fn().mockRejectedValue(new TypeError('fetch failed'))}
				passwordAutoComplete='current-password'
				alternate={{ text: 't', href: '/register', label: 'Register' }}
			/>,
		);
		const email = screen.getByLabelText<HTMLInputElement>('Email');
		fireEvent.change(email, { target: { value: 'a@example.com' } });
		fireEvent.change(screen.getByLabelText('Password'), {
			target: { value: 'password123' },
		});

		fireEvent.click(screen.getByRole('button', { name: 'Log in' }));

		const alert = await screen.findByRole('alert');
		expect(alert.textContent).toBe('Something went wrong. Try again.');
		expect(email.value).toBe('a@example.com');
	});
});
