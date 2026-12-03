import { TanStackDevtools } from '@tanstack/react-devtools';
import type { QueryClient } from '@tanstack/react-query';
import {
	createRootRouteWithContext,
	HeadContent,
	Scripts,
} from '@tanstack/react-router';
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools';
import type { ReactNode } from 'react';
import { APP_NAME } from '@/shared/lib/page-title';
import { Toaster } from '@/shared/ui/sonner';
import appCss from '../styles.css?url';

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()(
	{
		head: () => ({
			meta: [
				{ charSet: 'utf-8' },
				{ name: 'viewport', content: 'width=device-width, initial-scale=1' },
				{ title: APP_NAME },
				{ name: 'description', content: 'Personal diary of watched movies' },
			],
			links: [
				{ rel: 'stylesheet', href: appCss },
				{ rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
			],
		}),
		shellComponent: RootDocument,
	},
);

function RootDocument({ children }: { children: ReactNode }) {
	return (
		<html lang='en' className='h-full antialiased'>
			<head>
				<HeadContent />
			</head>
			<body className='flex min-h-full flex-col'>
				{children}
				<Toaster />
				<TanStackDevtools
					config={{ position: 'bottom-right' }}
					plugins={[
						{
							name: 'Tanstack Router',
							render: <TanStackRouterDevtoolsPanel />,
						},
					]}
				/>
				<Scripts />
			</body>
		</html>
	);
}
