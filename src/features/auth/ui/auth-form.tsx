'use client';

import Link from 'next/link';
import { unstable_rethrow } from 'next/navigation';
import {
	type FormEvent,
	startTransition,
	useActionState,
	useLayoutEffect,
	useRef,
	useState,
} from 'react';
import { Button } from '@/shared/ui/button';
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from '@/shared/ui/card';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import type { AuthState } from '../api/actions';
import { PasswordField } from './password-field';

type AuthFormProps = {
	title: string;
	description: string;
	submitLabel: string;
	action: (prev: AuthState, formData: FormData) => Promise<AuthState>;
	alternate: { text: string; href: string; label: string };
	passwordAutoComplete: 'current-password' | 'new-password';
	passwordMinLength?: number;
};

const initialState: AuthState = { error: null, message: null };

export function AuthForm({
	title,
	description,
	submitLabel,
	action,
	alternate,
	passwordAutoComplete,
	passwordMinLength,
}: AuthFormProps) {
	const formRef = useRef<HTMLFormElement>(null);
	const [state, formAction, isPending] = useActionState(
		async (prev: AuthState, formData: FormData) => {
			try {
				const next = await action(prev, formData);
				// A message means success: clear the fields. Errors keep them.
				if (next.message) formRef.current?.reset();
				return next;
			} catch (error) {
				// A redirect() inside the action arrives as a thrown error.
				unstable_rethrow(error);
				return { error: 'Something went wrong. Try again.', message: null };
			}
		},
		initialState,
	);
	const [isStale, setIsStale] = useState(false);

	// Cache Components keeps state after leaving the page: come back to a clean form.
	useLayoutEffect(() => {
		const form = formRef.current;
		return () => {
			form?.reset();
			setIsStale(true);
		};
	}, []);

	// A form `action` resets the fields after every submit; dispatching manually keeps what was typed.
	function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const formData = new FormData(event.currentTarget);
		startTransition(() => {
			setIsStale(false);
			formAction(formData);
		});
	}

	return (
		<Card className='w-full max-w-sm'>
			<CardHeader>
				<CardTitle>
					<h1>{title}</h1>
				</CardTitle>
				<CardDescription>{description}</CardDescription>
			</CardHeader>
			<form ref={formRef} action={formAction} onSubmit={handleSubmit}>
				<CardContent className='flex flex-col gap-4'>
					<div className='flex flex-col gap-2'>
						<Label htmlFor='email'>Email</Label>
						<Input
							id='email'
							name='email'
							type='email'
							autoComplete='email'
							required
						/>
					</div>
					<PasswordField
						autoComplete={passwordAutoComplete}
						minLength={passwordMinLength}
					/>
					{!isStale && state.error && (
						<p role='alert' className='text-sm text-destructive'>
							{state.error}
						</p>
					)}
					{!isStale && state.message && (
						<output className='text-sm text-muted-foreground'>
							{state.message}
						</output>
					)}
				</CardContent>
				<CardFooter className='mt-4 flex flex-col gap-3'>
					<Button type='submit' className='w-full' disabled={isPending}>
						{isPending ? 'Please wait…' : submitLabel}
					</Button>
					<p className='text-sm text-muted-foreground'>
						{alternate.text}{' '}
						<Link href={alternate.href} className='underline'>
							{alternate.label}
						</Link>
					</p>
				</CardFooter>
			</form>
		</Card>
	);
}
