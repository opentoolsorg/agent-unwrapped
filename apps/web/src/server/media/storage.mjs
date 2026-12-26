import { APPROVED_MEDIA_SPECS } from './constants.mjs';
import { objectKeyForApprovedMedia, prefixForWrapped, MediaKeyError } from './keys.mjs';
import { validateApprovedMediaBytes, MediaValidationError } from './validate.mjs';

/**
 * @typedef {import('./constants.mjs').ApprovedMediaKind} ApprovedMediaKind
 */

/**
 * @param {ArrayBuffer | Uint8Array | ReadableStream} body
 * @param {ApprovedMediaKind} kind
 */
async function materializeAndValidate(body, kind) {
	const max = APPROVED_MEDIA_SPECS[kind].maxBytes;

	if (body instanceof ArrayBuffer || body instanceof Uint8Array) {
		const validated = validateApprovedMediaBytes(kind, body, undefined);
		return {
			bytes: body instanceof Uint8Array ? body : new Uint8Array(body),
			contentType: validated.contentType,
			size: validated.size,
		};
	}

	const reader = body.getReader();
	const chunks = [];
	let total = 0;

	while (true) {
		const { done, value } = await reader.read();
		if (done) break;
		if (!value?.length) continue;
		total += value.byteLength;
		if (total > max) {
			throw new MediaStorageError('TOO_LARGE', `File exceeds maximum size for ${kind}`);
		}
		chunks.push(value);
	}

	const bytes = new Uint8Array(total);
	let offset = 0;
	for (const chunk of chunks) {
		bytes.set(chunk, offset);
		offset += chunk.byteLength;
	}

	const validated = validateApprovedMediaBytes(kind, bytes, undefined);
	return { bytes, contentType: validated.contentType, size: validated.size };
}

/**
 * Store only approved rendered MP4/PNG bytes in R2.
 * @param {import('@cloudflare/workers-types').R2Bucket} bucket
 * @param {{
 *   wrappedId: string;
 *   kind: ApprovedMediaKind;
 *   body: ArrayBuffer | Uint8Array | ReadableStream;
 *   contentType?: string;
 *   customMetadata?: Record<string, string>;
 * }} options
 */
export async function putApprovedRenderedMedia(bucket, options) {
	const { wrappedId, kind, body, contentType, customMetadata } = options;

	let key;
	try {
		key = objectKeyForApprovedMedia(wrappedId, kind);
	} catch (err) {
		if (err instanceof MediaKeyError) {
			throw new MediaStorageError(err.code, err.message);
		}
		throw err;
	}

	const normalizedDeclared = (contentType ?? '').split(';')[0].trim().toLowerCase();
	if (
		normalizedDeclared &&
		normalizedDeclared !== APPROVED_MEDIA_SPECS[kind].contentType
	) {
		throw new MediaStorageError(
			'CONTENT_TYPE_MISMATCH',
			`Expected ${APPROVED_MEDIA_SPECS[kind].contentType}`,
		);
	}

	let materialized;
	try {
		materialized = await materializeAndValidate(body, kind);
	} catch (err) {
		if (err instanceof MediaValidationError) {
			throw new MediaStorageError(err.code, err.message);
		}
		throw err;
	}

	const result = await bucket.put(key, materialized.bytes, {
		httpMetadata: { contentType: materialized.contentType },
		customMetadata: {
			wrappedId,
			kind,
			...customMetadata,
		},
	});

	return {
		key,
		size: materialized.size,
		contentType: materialized.contentType,
		etag: result?.etag ?? null,
		uploaded: result?.uploaded ?? null,
	};
}

/**
 * @param {import('@cloudflare/workers-types').R2Bucket} bucket
 * @param {string} wrappedId
 * @param {ApprovedMediaKind} kind
 */
export async function getApprovedRenderedMedia(bucket, wrappedId, kind) {
	const key = objectKeyForApprovedMedia(wrappedId, kind);
	return bucket.get(key);
}

/**
 * Remove all approved rendered objects for a Wrapped (video + card).
 * @param {import('@cloudflare/workers-types').R2Bucket} bucket
 * @param {string} wrappedId
 */
export async function deleteApprovedRenderedMediaForWrapped(bucket, wrappedId) {
	const prefix = prefixForWrapped(wrappedId);
	const listed = await bucket.list({ prefix });
	await Promise.all((listed.objects ?? []).map((obj) => bucket.delete(obj.key)));
	return { deleted: listed.objects?.length ?? 0, prefix };
}

export class MediaStorageError extends Error {
	/**
	 * @param {string} code
	 * @param {string} message
	 */
	constructor(code, message) {
		super(message);
		this.code = code;
		this.name = 'MediaStorageError';
	}
}

export { MediaValidationError, MediaKeyError };