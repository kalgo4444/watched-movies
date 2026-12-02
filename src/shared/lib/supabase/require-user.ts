import 'server-only';
import { redirect } from 'next/navigation';
import { getSignedInClient } from './server';

export async function requireUser(): Promise<void> {
	if (!(await getSignedInClient())) redirect('/login');
}
