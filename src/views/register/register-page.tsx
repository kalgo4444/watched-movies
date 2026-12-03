import { RegisterForm } from '@/features/auth/ui/register-form';
import { Brand } from '@/shared/ui/brand';

export function RegisterPage() {
	return (
		<main className='flex flex-1 flex-col items-center justify-center gap-6 p-4'>
			<Brand />
			<RegisterForm />
		</main>
	);
}
