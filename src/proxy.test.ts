// @vitest-environment node
import { NextRequest, type NextResponse } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { proxy } from './proxy';

const getClaims = vi.fn();
const getUser = vi.fn();

vi.mock('@supabase/ssr', () => ({
	createServerClient: () => ({ auth: { getClaims, getUser } }),
}));
vi.mock('@/shared/config/env', () => ({
	env: { supabaseUrl: 'http://localhost', supabasePublishableKey: 'key' },
}));

function visit(path: string) {
	return proxy(new NextRequest(new URL(path, 'http://localhost')));
}

function location(response: NextResponse) {
	return response.headers.get('location');
}

describe('proxy with a revoked session whose token has not expired', () => {
	beforeEach(() => {
		getClaims.mockResolvedValue({ data: { claims: { sub: 'user' } } });
		getUser.mockReset().mockResolvedValue({ data: { user: null } });
	});

	it('lets the user reach the login page', async () => {
		expect(location(await visit('/login'))).toBeNull();
	});

	it('skips the Auth round trip on other pages', async () => {
		await visit('/movies');
		expect(getUser).not.toHaveBeenCalled();
	});
});
