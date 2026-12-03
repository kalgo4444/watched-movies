import { createServerClient } from '@supabase/ssr';
import { getCookies, setCookie } from '@tanstack/react-start/server';
import { getSupabaseEnv } from '@/shared/config/env.server';

// No browser Supabase client exists, so scripts never need to read the session cookie.
const cookieOptions = {
	httpOnly: true,
	secure: process.env.NODE_ENV === 'production',
	sameSite: 'lax',
	path: '/',
} as const;

/** Supabase client bound to the current request's cookies. Server only. */
export function createSupabaseServerClient() {
	const { url, publishableKey } = getSupabaseEnv();

	return createServerClient(url, publishableKey, {
		cookieOptions,
		cookies: {
			getAll() {
				return Object.entries(getCookies()).map(([name, value]) => ({
					name,
					value,
				}));
			},
			setAll(cookiesToSet) {
				for (const { name, value, options } of cookiesToSet) {
					setCookie(name, value, options);
				}
			},
		},
	});
}
