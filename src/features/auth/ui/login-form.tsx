import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { loginFn } from '../api/auth';
import { AuthForm } from './auth-form';

export function LoginForm() {
	const queryClient = useQueryClient();
	const navigate = useNavigate();

	async function handleSuccess() {
		// Start the new session with an empty cache.
		queryClient.clear();
		await navigate({ to: '/movies' });
	}

	return (
		<AuthForm
			title='Log in'
			description='Welcome back to your movie diary.'
			submitLabel='Log in'
			submit={credentials => loginFn({ data: credentials })}
			onSuccess={handleSuccess}
			passwordAutoComplete='current-password'
			alternate={{ text: 'No account?', to: '/register', label: 'Register' }}
		/>
	);
}
