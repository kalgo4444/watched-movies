import { createServerClient } from '@supabase/ssr';
import { type NextRequest, NextResponse } from 'next/server';
import { env } from '@/shared/config/env';
import { cookieOptions } from './cookie-options';

type SessionResult = { response: NextResponse; isSignedIn: boolean };

// Official @supabase/ssr pattern: refresh the auth token and forward cookies to both request and response.
export async function updateSession(
	request: NextRequest,
	{ verify }: { verify: boolean },
): Promise<SessionResult> {
	let response = NextResponse.next({ request });

	const supabase = createServerClient(
		env.supabaseUrl,
		env.supabasePublishableKey,
		{
			cookieOptions,
			cookies: {
				getAll() {
					return request.cookies.getAll();
				},
				setAll(cookiesToSet, headers) {
					for (const { name, value } of cookiesToSet) {
						request.cookies.set(name, value);
					}
					response = NextResponse.next({ request });
					for (const { name, value, options } of cookiesToSet) {
						response.cookies.set(name, value, options);
					}
					for (const [key, value] of Object.entries(headers)) {
						response.headers.set(key, value);
					}
				},
			},
		},
	);

	// Do not run code between createServerClient and the auth call.
	// getClaims verifies the JWT locally with asymmetric signing keys (no Auth round trip),
	// so it can't see a revoked session. `verify` asks Auth, which also clears its cookies.
	if (verify) {
		const { data } = await supabase.auth.getUser();
		return { response, isSignedIn: Boolean(data.user) };
	}
	const { data } = await supabase.auth.getClaims();

	return { response, isSignedIn: Boolean(data?.claims) };
}
