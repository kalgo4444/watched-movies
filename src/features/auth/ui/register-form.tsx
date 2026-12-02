'use client';

import { register } from '../actions';
import { MIN_PASSWORD_LENGTH } from '../model/password';
import { AuthForm } from './auth-form';

export function RegisterForm() {
	return (
		<AuthForm
			title='Register'
			description='Start your watched movies diary.'
			submitLabel='Create account'
			action={register}
			passwordMinLength={MIN_PASSWORD_LENGTH}
			alternate={{
				text: 'Already have an account?',
				href: '/login',
				label: 'Log in',
			}}
		/>
	);
}
