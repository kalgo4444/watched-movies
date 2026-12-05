import { redirect } from '@tanstack/react-router';
import { createMiddleware } from '@tanstack/react-start';
import { createSupabaseServerClient } from '@/shared/lib/supabase/client.server';

/**
 * Server functions are public endpoints and route guards are only UX,
 * so every function that touches private data or TMDB verifies the user here.
 */
export const authMiddleware = createMiddleware({ type: 'function' }).server(
	async ({ next }) => {
		const supabase = createSupabaseServerClient();
		const {
			data: { user },
		} = await supabase.auth.getUser();
		if (!user) {
			throw redirect({ to: '/login' });
		}
		return next({ context: { supabase, user } });
	},
);
