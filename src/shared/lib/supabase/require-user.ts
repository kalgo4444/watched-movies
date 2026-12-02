import 'server-only';
import { redirect } from 'next/navigation';
import { getCurrentUser } from './server';

export async function requireUser(): Promise<void> {
	if (!(await getCurrentUser())) redirect('/login');
}
