'use client';

import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { type AuthState, register } from '../api/actions';
import { MIN_PASSWORD_LENGTH } from '../model/password';
import { AuthForm } from './auth-form';

export function RegisterForm() {
	const router = useRouter();

	// Notify from the action, not an effect: Cache Components keeps route state and would replay effects.
	async function registerAndNotify(prev: AuthState, formData: FormData) {
		const next = await register(prev, formData);
		if (next.message) toast.success(next.message);
		if (next.redirectTo) router.push(next.redirectTo);
		return next;
	}

	return (
		<AuthForm
			title='Register'
			description='Start your watched movies diary.'
			submitLabel='Create account'
			action={registerAndNotify}
			passwordAutoComplete='new-password'
			passwordMinLength={MIN_PASSWORD_LENGTH}
			alternate={{
				text: 'Already have an account?',
				href: '/login',
				label: 'Log in',
			}}
		/>
	);
}
