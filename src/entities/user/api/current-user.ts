import { queryOptions } from '@tanstack/react-query';
import { createServerFn } from '@tanstack/react-start';
import { createSupabaseServerClient } from '@/shared/lib/supabase/client.server';

export type CurrentUser = { id: string; email: string | null };

/** Verified with Supabase Auth (getUser), so a revoked session returns null. */
export const getCurrentUserFn = createServerFn({ method: 'GET' }).handler(
	async (): Promise<CurrentUser | null> => {
		const supabase = createSupabaseServerClient();
		const {
			data: { user },
		} = await supabase.auth.getUser();
		return user ? { id: user.id, email: user.email ?? null } : null;
	},
);

export const currentUserKey = ['current-user'] as const;

// Only drives route guards and the header; server functions verify the user themselves.
export const currentUserQueryOptions = () =>
	queryOptions({
		queryKey: currentUserKey,
		queryFn: () => getCurrentUserFn(),
		staleTime: 5 * 60_000,
	});
