'use client';

import Link, { useLinkStatus } from 'next/link';
import { buttonVariants } from '@/shared/ui/button';

function Label() {
	const { pending } = useLinkStatus();
	return pending ? 'Loading…' : 'Load more';
}

export function LoadMoreLink({ href }: { href: string }) {
	return (
		<Link
			href={href}
			replace
			scroll={false}
			className={buttonVariants({
				variant: 'outline',
				className: 'self-center',
			})}
		>
			<Label />
		</Link>
	);
}
