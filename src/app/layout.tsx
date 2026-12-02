import type { Metadata } from 'next';
import { Geist } from 'next/font/google';
import { Toaster } from '@/shared/ui/sonner';
import './globals.css';

const geistSans = Geist({
	variable: '--font-geist-sans',
	subsets: ['latin'],
});

export const metadata: Metadata = {
	title: { default: 'Watched Movies', template: '%s · Watched Movies' },
	description: 'Personal diary of watched movies',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
	return (
		<html lang='en' className={`${geistSans.variable} h-full antialiased`}>
			<body className='min-h-full flex flex-col'>
				{children}
				<Toaster />
			</body>
		</html>
	);
}
