import { APPROVED_MEDIA_KINDS, RENDERED_MEDIA_BINDING } from './constants.mjs';
import { MediaStorageError, putApprovedRenderedMedia } from './storage.mjs';

const UPLOAD_PATH = /^\/api\/publish\/([A-Za-z0-9_-]{8,64})\/media\/(video|card)\/?$/;

/**
 * Upload endpoint for CLI publish flow (auth enforced by outer route wrapper in P4-1).
 * PUT or POST with raw mp4/png body.
 *
 * @param {Request} request
 * @param {{ [key: string]: unknown }} env
 */
export async function handleApprovedMediaUploadRequest(request, env) {
	if (request.method !== 'PUT' && request.method !== 'POST') {
		return new Response('Method Not Allowed', { status: 405 });
	}

	const match = new URL(request.url).pathname.match(UPLOAD_PATH);
	if (!match) {
		return new Response('Not Found', { status: 404 });
	}

	const wrappedId = match[1];
	const kind = match[2];
	if (!APPROVED_MEDIA_KINDS.includes(kind)) {
		return jsonError('INVALID_KIND', 'Only video and card uploads are allowed', 400);
	}

	const bucket = env[RENDERED_MEDIA_BINDING];
	if (!bucket || typeof bucket.put !== 'function') {
		return jsonError('R2_UNAVAILABLE', 'Rendered media storage is not configured', 503);
	}

	try {
		const result = await putApprovedRenderedMedia(bucket, {
			wrappedId,
			kind,
			body: request.body ?? new Uint8Array(),
			contentType: request.headers.get('Content-Type') ?? undefined,
		});

		return Response.json({
			ok: true,
			wrappedId,
			kind,
			key: result.key,
			size: result.size,
			contentType: result.contentType,
			etag: result.etag,
		});
	} catch (err) {
		if (err instanceof MediaStorageError) {
			const status = err.code === 'TOO_LARGE' ? 413 : 400;
			return jsonError(err.code, err.message, status);
		}
		console.error('approved media upload failed', err);
		return jsonError('UPLOAD_FAILED', 'Upload failed', 500);
	}
}

/**
 * @param {string} code
 * @param {string} message
 * @param {number} status
 */
function jsonError(code, message, status) {
	return Response.json({ ok: false, error: { code, message } }, { status });
}