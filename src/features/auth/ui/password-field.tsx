'use client';

import { EyeIcon, EyeOffIcon } from 'lucide-react';
import { useLayoutEffect, useState } from 'react';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';

type PasswordFieldProps = {
	autoComplete: 'current-password' | 'new-password';
	minLength?: number;
};

export function PasswordField({ autoComplete, minLength }: PasswordFieldProps) {
	const [isVisible, setIsVisible] = useState(false);

	// Cache Components keeps state after leaving the page: hide the password again.
	useLayoutEffect(() => () => setIsVisible(false), []);

	return (
		<div className='flex flex-col gap-2'>
			<Label htmlFor='password'>Password</Label>
			<div className='relative'>
				<Input
					id='password'
					name='password'
					type={isVisible ? 'text' : 'password'}
					autoComplete={autoComplete}
					minLength={minLength}
					aria-describedby={minLength ? 'password-hint' : undefined}
					className='pr-9'
					required
				/>
				<Button
					type='button'
					variant='ghost'
					size='icon-sm'
					className='absolute top-0.5 right-0.5 max-sm:size-9'
					aria-label='Show password'
					aria-pressed={isVisible}
					onClick={() => setIsVisible(visible => !visible)}
				>
					{isVisible ? <EyeOffIcon /> : <EyeIcon />}
				</Button>
			</div>
			{minLength && (
				<p id='password-hint' className='text-xs text-muted-foreground'>
					At least {minLength} characters.
				</p>
			)}
		</div>
	);
}
