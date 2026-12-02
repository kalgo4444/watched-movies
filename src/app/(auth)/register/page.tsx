import type { Metadata } from 'next';
import { RegisterPage } from '@/views/register/register-page';

export const metadata: Metadata = { title: 'Register' };

export default function Page() {
	return <RegisterPage />;
}
