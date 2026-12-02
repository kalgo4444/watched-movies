import { Button } from '@/shared/ui/button';
import { logout } from '../api/actions';

export function LogoutButton() {
	return (
		<form action={logout}>
			<Button type='submit' variant='outline' size='sm' className='max-sm:h-10'>
				Log out
			</Button>
		</form>
	);
}
