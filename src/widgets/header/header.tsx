import { Link } from '@tanstack/react-router';
import { LogoutButton } from '@/features/auth/ui/logout-button';
import { Brand } from '@/shared/ui/brand';

const NAV_ITEMS = [
	{ to: '/movies', label: 'Movies' },
	{ to: '/search', label: 'Search' },
] as const;

export function Header({ email }: { email: string | null }) {
	return (
		<header className='border-b'>
			<div className='mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4'>
				<nav className='flex items-center gap-4 text-sm font-medium'>
					<Link to='/movies' className='mr-2 flex items-center max-sm:h-10'>
						<Brand labelClassName='max-sm:sr-only' />
					</Link>
					{NAV_ITEMS.map(item => (
						<Link
							key={item.to}
							to={item.to}
							className='py-3'
							activeProps={{
								className: 'underline decoration-2 underline-offset-8',
							}}
							inactiveProps={{
								className: 'text-muted-foreground hover:text-foreground',
							}}
						>
							{item.label}
						</Link>
					))}
				</nav>
				<div className='flex items-center gap-3'>
					<span className='hidden text-sm text-muted-foreground sm:inline'>
						{email}
					</span>
					<LogoutButton />
				</div>
			</div>
		</header>
	);
}
