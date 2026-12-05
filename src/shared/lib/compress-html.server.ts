import { pipeline, Readable } from 'node:stream';
import type { ReadableStream as NodeReadableStream } from 'node:stream/web';
import { constants, createGzip } from 'node:zlib';

export function compressHtml(
	response: Response,
	acceptEncoding: string,
): Response {
	const isHtml = response.headers.get('content-type')?.startsWith('text/html');
	if (
		!response.body ||
		!isHtml ||
		response.headers.has('content-encoding') ||
		!/\bgzip\b/.test(acceptEncoding)
	) {
		return response;
	}

	// Sync flush sends each SSR chunk as it arrives instead of buffering the stream.
	const gzip = createGzip({ flush: constants.Z_SYNC_FLUSH });
	// pipeline destroys both streams on failure, which errors the response body.
	// The casts bridge the DOM and Node typings of the same runtime stream class.
	// oxlint-disable-next-line typescript/no-unsafe-type-assertion -- DOM and Node typings of the same class.
	const source = Readable.fromWeb(response.body as NodeReadableStream);
	pipeline(source, gzip, () => {});

	const headers = new Headers(response.headers);
	headers.set('content-encoding', 'gzip');
	headers.append('vary', 'Accept-Encoding');
	headers.delete('content-length');
	// oxlint-disable-next-line typescript/no-unsafe-type-assertion -- DOM and Node typings of the same class.
	return new Response(Readable.toWeb(gzip) as ReadableStream, {
		status: response.status,
		statusText: response.statusText,
		headers,
	});
}
