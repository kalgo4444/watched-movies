import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';
import { currentUserQueryOptions } from '@/entities/user/api/current-user';
import { Brand } from '@/shared/ui/brand';

/** Public pages: /login and /register. A signed-in user goes to /movies. */
export const Route = createFileRoute('/_auth')({
	beforeLoad: async ({ context }) => {
		// Always ask Supabase here: a cached user from a revoked session
		// would bounce between /login and /movies.
		const user = await context.queryClient.fetchQuery({
			...currentUserQueryOptions(),
			staleTime: 0,
		});
		if (user) {
			throw redirect({ to: '/movies' });
		}
	},
	component: AuthLayout,
});

function AuthLayout() {
	return (
		<main className='flex flex-1 flex-col items-center justify-center gap-6 p-4'>
			<Brand />
			<Outlet />
		</main>
	);
}
