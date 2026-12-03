import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { toast } from 'sonner';
import { Button } from '@/shared/ui/button';
import { logoutFn } from '../api/auth';

export function LogoutButton() {
	const queryClient = useQueryClient();
	const navigate = useNavigate();
	const logout = useMutation({
		mutationFn: () => logoutFn(),
		onSuccess: async () => {
			await navigate({ to: '/login' });
			// Drop the previous user's cached data.
			queryClient.clear();
		},
		onError: () => toast.error('Could not log out. Try again.'),
	});

	return (
		<Button
			variant='outline'
			size='sm'
			className='max-sm:h-10'
			disabled={logout.isPending}
			onClick={() => logout.mutate()}
		>
			Log out
		</Button>
	);
}
