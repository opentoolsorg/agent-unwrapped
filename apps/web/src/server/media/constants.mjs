/** R2 binding name in wrangler.jsonc — must match `r2_buckets[].binding`. */
export const RENDERED_MEDIA_BINDING = 'RENDERED_MEDIA';

/** Production bucket name (created in Cloudflare dashboard; mirrored in wrangler). */
export const RENDERED_MEDIA_BUCKET_NAME = 'agent-wrapped-rendered-media';

/** Only locally rendered publish artifacts — never raw logs or story HTML. */
export const APPROVED_MEDIA_KINDS = ['video', 'card'];

/** @typedef {'video' | 'card'} ApprovedMediaKind */

/** @type {Record<ApprovedMediaKind, { extension: string, contentType: string, maxBytes: number }>} */
export const APPROVED_MEDIA_SPECS = {
	video: {
		extension: 'mp4',
		contentType: 'video/mp4',
		maxBytes: 80 * 1024 * 1024,
	},
	card: {
		extension: 'png',
		contentType: 'image/png',
		maxBytes: 5 * 1024 * 1024,
	},
};

/** Safe published Wrapped id (nanoid/cuid-style). */
export const WRAPPED_ID_PATTERN = /^[A-Za-z0-9_-]{8,64}$/;