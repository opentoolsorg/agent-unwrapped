import { APPROVED_MEDIA_KINDS, APPROVED_MEDIA_SPECS } from './constants.mjs';

export class MediaValidationError extends Error {
	/**
	 * @param {string} code
	 * @param {string} message
	 */
	constructor(code, message) {
		super(message);
		this.code = code;
		this.name = 'MediaValidationError';
	}
}

/**
 * @param {import('./constants.mjs').ApprovedMediaKind} kind
 * @param {ArrayBuffer | Uint8Array} bytes
 * @param {string | null | undefined} declaredContentType
 */
export function validateApprovedMediaBytes(kind, bytes, declaredContentType) {
	if (!APPROVED_MEDIA_KINDS.includes(kind)) {
		throw new MediaValidationError('INVALID_KIND', 'Only video (mp4) and card (png) uploads are allowed');
	}

	const spec = APPROVED_MEDIA_SPECS[kind];
	const body = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);

	if (body.byteLength === 0) {
		throw new MediaValidationError('EMPTY_BODY', 'Upload body is empty');
	}
	if (body.byteLength > spec.maxBytes) {
		throw new MediaValidationError('TOO_LARGE', `File exceeds maximum size for ${kind}`);
	}

	const normalizedType = (declaredContentType ?? '').split(';')[0].trim().toLowerCase();
	if (normalizedType && normalizedType !== spec.contentType) {
		throw new MediaValidationError('CONTENT_TYPE_MISMATCH', `Expected ${spec.contentType}`);
	}

	if (kind === 'card') {
		if (!isPng(body)) {
			throw new MediaValidationError('INVALID_FORMAT', 'Card upload must be a PNG image');
		}
	} else if (kind === 'video') {
		if (!isMp4(body)) {
			throw new MediaValidationError('INVALID_FORMAT', 'Video upload must be an MP4 file');
		}
	}

	return {
		kind,
		contentType: spec.contentType,
		size: body.byteLength,
	};
}

/** @param {Uint8Array} bytes */
function isPng(bytes) {
	const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
	if (bytes.length < sig.length) return false;
	return sig.every((b, i) => bytes[i] === b);
}

/** @param {Uint8Array} bytes */
function isMp4(bytes) {
	// ISO BMFF: size (4) + 'ftyp' (4) at offset 0 or after a wide atom.
	if (bytes.length < 12) return false;
	if (bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70) {
		return true;
	}
	// Some encoders use a small leading free/skip box; scan first 32 bytes for ftyp.
	const limit = Math.min(bytes.length - 4, 32);
	for (let i = 0; i <= limit; i += 1) {
		if (bytes[i] === 0x66 && bytes[i + 1] === 0x74 && bytes[i + 2] === 0x79 && bytes[i + 3] === 0x70) {
			return true;
		}
	}
	return false;
}