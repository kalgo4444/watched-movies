import { type NextRequest, NextResponse } from 'next/server';
import { updateSession } from '@/shared/lib/supabase/middleware';

const AUTH_PAGES = ['/login', '/register'];

function redirectKeepingCookies(
	request: NextRequest,
	sessionResponse: NextResponse,
	pathname: string,
) {
	const redirect = NextResponse.redirect(new URL(pathname, request.url));
	for (const cookie of sessionResponse.cookies.getAll()) {
		redirect.cookies.set(cookie);
	}
	return redirect;
}

export async function proxy(request: NextRequest) {
	// Exact match, so a future /login-history route is not public by accident.
	const isAuthPage = AUTH_PAGES.includes(request.nextUrl.pathname);
	// Views redirect a revoked session to /login; trusting its token there would bounce it back.
	const { response, isSignedIn } = await updateSession(request, {
		verify: isAuthPage,
	});

	if (!isSignedIn && !isAuthPage) {
		return redirectKeepingCookies(request, response, '/login');
	}
	if (isSignedIn && isAuthPage) {
		return redirectKeepingCookies(request, response, '/movies');
	}
	return response;
}

export const config = {
	matcher: [
		'/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
	],
};
