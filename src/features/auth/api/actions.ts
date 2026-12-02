'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/shared/lib/supabase/server';
import { MIN_PASSWORD_LENGTH } from '../model/password';

export type AuthState = {
	error: string | null;
	message: string | null;
	redirectTo?: '/login';
};

type Credentials = { email: string; password: string };

function readCredentials(formData: FormData): Credentials | string {
	const email = String(formData.get('email') ?? '').trim();
	const password = String(formData.get('password') ?? '');
	if (!email) return 'Email is required';
	if (!password) return 'Password is required';
	return { email, password };
}

export async function login(
	_prev: AuthState,
	formData: FormData,
): Promise<AuthState> {
	const credentials = readCredentials(formData);
	if (typeof credentials === 'string') {
		return { error: credentials, message: null };
	}

	const supabase = await createClient();
	const { error } = await supabase.auth.signInWithPassword(credentials);
	if (error) {
		console.error('login failed', error.code);
		const message =
			error.status === 429
				? 'Too many attempts. Try again later.'
				: 'Invalid email or password';
		return { error: message, message: null };
	}

	redirect('/movies');
}

export async function register(
	_prev: AuthState,
	formData: FormData,
): Promise<AuthState> {
	const credentials = readCredentials(formData);
	if (typeof credentials === 'string') {
		return { error: credentials, message: null };
	}
	if (credentials.password.length < MIN_PASSWORD_LENGTH) {
		return {
			error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters`,
			message: null,
		};
	}

	const supabase = await createClient();
	const { data, error } = await supabase.auth.signUp(credentials);
	if (error) {
		console.error('signup failed', error.code);
		// weak_password describes only the submitted password, so it's safe to show.
		const message =
			error.code === 'weak_password'
				? error.message
				: 'Could not create the account. If you already have one, log in.';
		return { error: message, message: null };
	}
	// "Confirm email" enabled in Supabase → no session until the user confirms.
	if (!data.session) {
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
}

export async function logout(): Promise<void> {
	const supabase = await createClient();
	await supabase.auth.signOut();
	redirect('/login');
}
