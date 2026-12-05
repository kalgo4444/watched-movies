import { createServerFn } from '@tanstack/react-start';
import { createSupabaseServerClient } from '@/shared/lib/supabase/client.server';
import { MIN_PASSWORD_LENGTH } from '../model/password';

export type Credentials = { email: string; password: string };

export type AuthResult = {
	error: string | null;
	message: string | null;
	redirectTo?: '/login';
};

function fail(error: string): AuthResult {
	return { error, message: null };
}

/** Server function input is attacker-controlled: check its shape again. */
function readCredentials(input: Credentials): Credentials | string {
	const email = typeof input?.email === 'string' ? input.email.trim() : '';
	const password = typeof input?.password === 'string' ? input.password : '';
	if (!email) {
		return 'Email is required';
	}
	if (!password) {
		return 'Password is required';
	}
	return { email, password };
}

export const loginFn = createServerFn({ method: 'POST' })
	.validator((input: Credentials) => input)
	.handler(async ({ data }): Promise<AuthResult> => {
		const credentials = readCredentials(data);
		if (typeof credentials === 'string') {
			return fail(credentials);
		}

		const supabase = createSupabaseServerClient();
		const { error } = await supabase.auth.signInWithPassword(credentials);
		if (error) {
			console.error('login failed', error.code);
			return fail(
				error.status === 429
					? 'Too many attempts. Try again later.'
					: 'Invalid email or password',
			);
		}
		return { error: null, message: null };
	});

export const registerFn = createServerFn({ method: 'POST' })
	.validator((input: Credentials) => input)
	.handler(async ({ data }): Promise<AuthResult> => {
		const credentials = readCredentials(data);
		if (typeof credentials === 'string') {
			return fail(credentials);
		}
		if (credentials.password.length < MIN_PASSWORD_LENGTH) {
			return fail(
				`Password must be at least ${MIN_PASSWORD_LENGTH} characters`,
			);
		}

		const supabase = createSupabaseServerClient();
		const { data: signUp, error } = await supabase.auth.signUp(credentials);
		if (error) {
			console.error('signup failed', error.code);
			// weak_password describes only the submitted password, so it's safe to show.
			return fail(
				error.code === 'weak_password'
					? error.message
					: 'Could not create the account. If you already have one, log in.',
			);
		}
		// "Confirm email" enabled in Supabase → no session until the user confirms.
		if (!signUp.session) {
			return {
				error: null,
				message: 'Check your email. If you already have an account, log in.',
			};
		}

		// signUp opens a session; close it so the user has to log in explicitly.
		await supabase.auth.signOut({ scope: 'local' });
		return {
			error: null,
			message: 'Account created. Please log in.',
			redirectTo: '/login',
		};
	});

export const logoutFn = createServerFn({ method: 'POST' }).handler(async () => {
	const supabase = createSupabaseServerClient();
	await supabase.auth.signOut();
});
