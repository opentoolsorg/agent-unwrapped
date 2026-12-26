import { APPROVED_MEDIA_SPECS, WRAPPED_ID_PATTERN } from './constants.mjs';

/**
 * @param {string} wrappedId
 * @param {import('./constants.mjs').ApprovedMediaKind} kind
 */
export function assertWrappedId(wrappedId) {
	if (!WRAPPED_ID_PATTERN.test(wrappedId)) {
		throw new MediaKeyError('INVALID_WRAPPED_ID', 'Invalid wrapped id');
	}
}

/**
 * R2 object key for an approved artifact.
 * @param {string} wrappedId
 * @param {import('./constants.mjs').ApprovedMediaKind} kind
 */
export function objectKeyForApprovedMedia(wrappedId, kind) {
	assertWrappedId(wrappedId);
	const spec = APPROVED_MEDIA_SPECS[kind];
	if (!spec) {
		throw new MediaKeyError('INVALID_KIND', 'Unknown media kind');
	}
	return `w/${wrappedId}/${kind}.${spec.extension}`;
}

/**
 * Prefix for all approved media objects belonging to one Wrapped.
 * @param {string} wrappedId
 */
export function prefixForWrapped(wrappedId) {
	assertWrappedId(wrappedId);
	return `w/${wrappedId}/`;
}

export class MediaKeyError extends Error {
	/**
	 * @param {string} code
	 * @param {string} message
	 */
	constructor(code, message) {
		super(message);
		this.code = code;
		this.name = 'MediaKeyError';
	}
}