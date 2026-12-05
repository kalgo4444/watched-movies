import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';
import { currentUserQueryOptions } from '@/entities/user/api/current-user';
import { AppLayout } from '@/widgets/app-layout/app-layout';

/** Route guard for UX only; server functions check the user themselves (authMiddleware). */
export const Route = createFileRoute('/_protected')({
	beforeLoad: async ({ context }) => {
		const user = await context.queryClient.fetchQuery(
			currentUserQueryOptions(),
		);
		if (!user) {
			throw redirect({ to: '/login' });
		}
		return { user };
	},
	component: ProtectedLayout,
});

function ProtectedLayout() {
	const { user } = Route.useRouteContext();
	return (
		<AppLayout email={user.email}>
			<Outlet />
		</AppLayout>
	);
}
