import { LoginForm } from '@/features/auth/ui/login-form';
import { Brand } from '@/shared/ui/brand';

export function LoginPage() {
	return (
		<main className='flex flex-1 flex-col items-center justify-center gap-6 p-4'>
			<Brand />
			<LoginForm />
		</main>
	);
}
