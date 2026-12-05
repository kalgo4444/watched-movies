import { useNavigate } from '@tanstack/react-router';
import { toast } from 'sonner';
import { registerFn } from '../api/auth';
import type { AuthResult } from '../api/auth';
import { MIN_PASSWORD_LENGTH } from '../model/password';
import { AuthForm } from './auth-form';

export function RegisterForm() {
	const navigate = useNavigate();

	async function handleSuccess(result: AuthResult) {
		if (result.message) {
			toast.success(result.message);
		}
		if (result.redirectTo) {
			await navigate({ to: result.redirectTo });
		}
	}

	return (
		<AuthForm
			title='Register'
			description='Start your watched movies diary.'
			submitLabel='Create account'
			submit={credentials => registerFn({ data: credentials })}
			onSuccess={handleSuccess}
			passwordAutoComplete='new-password'
			passwordMinLength={MIN_PASSWORD_LENGTH}
			alternate={{
				text: 'Already have an account?',
				to: '/login',
				label: 'Log in',
			}}
		/>
	);
}
