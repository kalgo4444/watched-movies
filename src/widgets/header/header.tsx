import Link from 'next/link';
import { Suspense } from 'react';
import { LogoutButton } from '@/features/auth/ui/logout-button';
import { createClient } from '@/shared/lib/supabase/server';
import { Skeleton } from '@/shared/ui/skeleton';
import { NavLink } from './nav-link';
import { NAV_LINK_CLASSES } from './nav-link-classes';

const NAV_ITEMS = [
	{ href: '/movies', label: 'Movies' },
	{ href: '/search', label: 'Search' },
] as const;

async function UserMenu() {
	const supabase = await createClient();
	const {
		data: { user },
	} = await supabase.auth.getUser();

	return (
		<div className='flex items-center gap-3'>
			<span className='hidden text-sm text-muted-foreground sm:inline'>
				{user?.email}
			</span>
			<LogoutButton />
		</div>
	);
}

export function Header() {
	return (
		<header className='border-b'>
			<div className='mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4'>
				<nav className='flex items-center gap-4 text-sm font-medium'>
					{NAV_ITEMS.map(item => (
						// usePathname is request-time data on /movies/[id].
						<Suspense
							key={item.href}
							fallback={
								<Link href={item.href} className={NAV_LINK_CLASSES}>
									{item.label}
								</Link>
							}
						>
							<NavLink {...item} />
						</Suspense>
					))}
				</nav>
				<Suspense fallback={<Skeleton className='h-8 w-40' />}>
					<UserMenu />
				</Suspense>
			</div>
		</header>
	);
}
