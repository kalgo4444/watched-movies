'use client';

import { cn } from 'cn';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NAV_LINK_CLASSES } from './nav-link-classes';

type NavLinkProps = { href: '/movies' | '/search'; label: string };

export function NavLink({ href, label }: NavLinkProps) {
	const pathname = usePathname();
	const isActive = pathname === href || pathname.startsWith(`${href}/`);

	return (
		<Link
			href={href}
			aria-current={isActive ? 'page' : undefined}
			className={cn(
				NAV_LINK_CLASSES,
				isActive
					? 'underline decoration-2 underline-offset-8'
					: 'text-muted-foreground hover:text-foreground',
			)}
		>
			{label}
		</Link>
	);
}
