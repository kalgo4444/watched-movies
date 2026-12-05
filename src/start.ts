import {
	createCsrfMiddleware,
	createMiddleware,
	createStart,
} from '@tanstack/react-start';
import { setResponseHeaders } from '@tanstack/react-start/server';
import { compressHtml } from '@/shared/lib/compress-html.server';

// 'unsafe-inline' because Start injects inline hydration scripts.
// TMDB images load straight from image.tmdb.org (no image proxy here).
const contentSecurityPolicy = [
	"default-src 'self'",
	"script-src 'self' 'unsafe-inline'",
	"style-src 'self' 'unsafe-inline'",
	"img-src 'self' data: https://image.tmdb.org",
	"font-src 'self'",
	"connect-src 'self'",
	"object-src 'none'",
	"base-uri 'self'",
	"form-action 'self'",
	"frame-ancestors 'none'",
].join('; ');

const securityHeaders: Record<string, string> = {
	'X-Frame-Options': 'DENY',
	'X-Content-Type-Options': 'nosniff',
	'Referrer-Policy': 'strict-origin-when-cross-origin',
};

// Production only: Vite HMR and the TanStack devtools need eval and other ports in dev.
const productionHeaders: Record<string, string> = {
	'Content-Security-Policy': contentSecurityPolicy,
	'Strict-Transport-Security': 'max-age=31536000',
};

const securityHeadersMiddleware = createMiddleware().server(({ next }) => {
	setResponseHeaders(
		new Headers(
			process.env.NODE_ENV === 'production'
				? { ...securityHeaders, ...productionHeaders }
				: securityHeaders,
		),
	);
	return next();
});

// Production only, like the headers above. nitro precompresses static assets, not SSR HTML.
const compressionMiddleware = createMiddleware().server(
	async ({ next, request }) => {
		const result = await next();
		if (process.env.NODE_ENV !== 'production') {
			return result;
		}
		const acceptEncoding = request.headers.get('accept-encoding') ?? '';
		return {
			...result,
			response: compressHtml(result.response, acceptEncoding),
		};
	},
);

// Defining src/start.ts turns off Start's default CSRF check, so add it back.
const csrfMiddleware = createCsrfMiddleware({
	filter: ctx => ctx.handlerType === 'serverFn',
});

export const startInstance = createStart(() => ({
	requestMiddleware: [
		csrfMiddleware,
		securityHeadersMiddleware,
		compressionMiddleware,
	],
}));
