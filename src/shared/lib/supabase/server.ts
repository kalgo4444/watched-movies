import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { connection } from 'next/server';
import { cache } from 'react';
import { env } from '@/shared/config/env';
import { cookieOptions } from './cookie-options';

export async function createClient() {
	// supabase-js reads Date.now(), which Cache Components only allows at request time.
	await connection();
	const cookieStore = await cookies();

	return createServerClient(env.supabaseUrl, env.supabasePublishableKey, {
		cookieOptions,
		cookies: {
			getAll() {
				return cookieStore.getAll();
			},
			setAll(cookiesToSet) {
				try {
					for (const { name, value, options } of cookiesToSet) {
						cookieStore.set(name, value, options);
					}
				} catch {
					// Called from a Server Component: safe to ignore, proxy refreshes the session.
				}
			},
		},
	});
}

/** Verified user for this request; React `cache()` shares one Supabase Auth call per render. */
export const getCurrentUser = cache(async () => {
	const supabase = await createClient();
	const {
		data: { user },
	} = await supabase.auth.getUser();
	return user;
});

/** Returns null unless Supabase verifies the session. Check this next to protected work. */
export async function getSignedInClient() {
	return (await getCurrentUser()) ? createClient() : null;
}
