// @vitest-environment node
import { gunzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { compressHtml } from './compress-html.server';

const html = `<!doctype html>${'<p>movie</p>'.repeat(100)}`;
const page = (type = 'text/html; charset=utf-8') =>
	new Response(html, { status: 404, headers: { 'content-type': type } });

describe('compressHtml', () => {
	it('gzips HTML and keeps the status', async () => {
		const response = compressHtml(page(), 'gzip, deflate, br');

		expect(response.status).toBe(404);
		expect(response.headers.get('content-encoding')).toBe('gzip');
		expect(response.headers.get('vary')).toBe('Accept-Encoding');
		const body = Buffer.from(await response.arrayBuffer());
		expect(gunzipSync(body).toString()).toBe(html);
	});

	it('leaves the response alone without gzip support', () => {
		const original = page();

		expect(compressHtml(original, 'identity')).toBe(original);
	});

	it('leaves non-HTML responses alone', () => {
		const original = page('application/json');

		expect(compressHtml(original, 'gzip')).toBe(original);
	});
});
