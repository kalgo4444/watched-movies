import { createFileRoute } from '@tanstack/react-router';
import { LoginForm } from '@/features/auth/ui/login-form';
import { pageTitle } from '@/shared/lib/page-title';

export const Route = createFileRoute('/_auth/login')({
	head: () => ({ meta: [{ title: pageTitle('Log in') }] }),
	component: LoginForm,
});
