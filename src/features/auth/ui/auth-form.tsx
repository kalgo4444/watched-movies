import { useMutation } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { useRef } from 'react';
import type { FormEvent } from 'react';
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
import type { AuthResult, Credentials } from '../api/auth';
import { PasswordField } from './password-field';

type AuthFormProps = {
	title: string;
	description: string;
	submitLabel: string;
	submit: (credentials: Credentials) => Promise<AuthResult>;
	/** Runs after a result without an error. */
	onSuccess: (result: AuthResult) => void | Promise<void>;
	alternate: { text: string; to: '/login' | '/register'; label: string };
	passwordAutoComplete: 'current-password' | 'new-password';
	passwordMinLength?: number;
};

export function AuthForm({
	title,
	description,
	submitLabel,
	submit,
	onSuccess,
	alternate,
	passwordAutoComplete,
	passwordMinLength,
}: AuthFormProps) {
	const formRef = useRef<HTMLFormElement>(null);
	const mutation = useMutation({
		mutationFn: submit,
		onSuccess: async result => {
			if (result.error) {
				return;
			}
			// A message means success: clear the fields. Errors keep them.
			if (result.message) {
				formRef.current?.reset();
			}
			await onSuccess(result);
		},
	});

	function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const formData = new FormData(event.currentTarget);
		mutation.mutate({
			email: String(formData.get('email') ?? ''),
			password: String(formData.get('password') ?? ''),
		});
	}

	const error = mutation.isError
		? 'Something went wrong. Try again.'
		: mutation.data?.error;
	const message = mutation.data?.message;

	return (
		<Card className='w-full max-w-sm'>
			<CardHeader>
				<CardTitle>
					<h1>{title}</h1>
				</CardTitle>
				<CardDescription>{description}</CardDescription>
			</CardHeader>
			<form ref={formRef} onSubmit={handleSubmit}>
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
					{error && (
						<p role='alert' className='text-sm text-destructive'>
							{error}
						</p>
					)}
					{message && (
						<output className='text-sm text-muted-foreground'>{message}</output>
					)}
				</CardContent>
				<CardFooter className='mt-4 flex flex-col gap-3'>
					<Button
						type='submit'
						className='w-full'
						disabled={mutation.isPending}
					>
						{mutation.isPending ? 'Please wait…' : submitLabel}
					</Button>
					<p className='text-sm text-muted-foreground'>
						{alternate.text}{' '}
						<Link to={alternate.to} className='underline'>
							{alternate.label}
						</Link>
					</p>
				</CardFooter>
			</form>
		</Card>
	);
}
