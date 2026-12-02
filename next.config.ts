import type { NextConfig } from 'next';

// 'unsafe-inline' because Next injects inline scripts and nonces would disable prerendering.
const scriptSrc =
	process.env.NODE_ENV === 'production'
		? "'self' 'unsafe-inline'"
		: "'self' 'unsafe-inline' 'unsafe-eval'";

const contentSecurityPolicy = [
	"default-src 'self'",
	`script-src ${scriptSrc}`,
	"style-src 'self' 'unsafe-inline'",
	"img-src 'self' data:",
	"object-src 'none'",
	"base-uri 'self'",
	"form-action 'self'",
	"frame-ancestors 'none'",
].join('; ');

const securityHeaders = [
	{ key: 'X-Frame-Options', value: 'DENY' },
	{ key: 'Content-Security-Policy', value: contentSecurityPolicy },
	{ key: 'Strict-Transport-Security', value: 'max-age=31536000' },
	{ key: 'X-Content-Type-Options', value: 'nosniff' },
	{ key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
];

const nextConfig: NextConfig = {
	// Self-contained server bundle for the Docker image.
	output: 'standalone',
	poweredByHeader: false,
	cacheComponents: true,
	partialPrefetching: true,
	reactCompiler: true,
	async headers() {
		return [{ source: '/(.*)', headers: securityHeaders }];
	},
	images: {
		// TMDB image files never change at a given path.
		minimumCacheTTL: 2_592_000, // 30 days
		remotePatterns: [
			{ protocol: 'https', hostname: 'image.tmdb.org', pathname: '/t/p/**' },
		],
	},
	turbopack: {
		rules: {
			'*.css': {
				loaders: ['@tailwindcss/turbopack'],
				as: '*.css',
			},
		},
	},
};

export default nextConfig;
