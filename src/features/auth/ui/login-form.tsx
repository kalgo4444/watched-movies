'use client';

import { login } from '../api/actions';
import { AuthForm } from './auth-form';

export function LoginForm() {
	return (
		<AuthForm
			title='Log in'
			description='Welcome back to your movie diary.'
			submitLabel='Log in'
			action={login}
			passwordAutoComplete='current-password'
			alternate={{
				text: 'No account?',
				href: '/register',
				label: 'Register',
			}}
		/>
	);
}
