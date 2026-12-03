import { createFileRoute } from '@tanstack/react-router';
import { RegisterForm } from '@/features/auth/ui/register-form';
import { pageTitle } from '@/shared/lib/page-title';

export const Route = createFileRoute('/_auth/register')({
	head: () => ({ meta: [{ title: pageTitle('Register') }] }),
	component: RegisterForm,
});
