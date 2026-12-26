import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
	objectKeyForApprovedMedia,
	validateApprovedMediaBytes,
	MediaValidationError,
	putApprovedRenderedMedia,
} from '../apps/web/src/server/media/index.mjs';

const minimalPng = new Uint8Array([
	0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
]);

const minimalMp4 = new Uint8Array([
	0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73, 0x6f, 0x6d, 0x00, 0x00, 0x02, 0x00,
]);

test('object keys are stable under w/<id>/', () => {
	assert.equal(objectKeyForApprovedMedia('abcd1234', 'video'), 'w/abcd1234/video.mp4');
	assert.equal(objectKeyForApprovedMedia('abcd1234', 'card'), 'w/abcd1234/card.png');
});

test('rejects non mp4/png payloads', () => {
	assert.throws(
		() => validateApprovedMediaBytes('card', new TextEncoder().encode('not-a-png'), 'image/png'),
		MediaValidationError,
	);
	assert.throws(
		() => validateApprovedMediaBytes('video', new TextEncoder().encode('not-mp4'), 'video/mp4'),
		MediaValidationError,
	);
});

test('accepts minimal png and mp4 signatures', () => {
	assert.equal(validateApprovedMediaBytes('card', minimalPng, 'image/png').kind, 'card');
	assert.equal(validateApprovedMediaBytes('video', minimalMp4, 'video/mp4').kind, 'video');
});

test('putApprovedRenderedMedia writes only to R2 mock', async () => {
	/** @type {{ key?: string; data?: Uint8Array; meta?: unknown }} */
	const store = {};
	const bucket = {
		async put(key, value, options) {
			store.key = key;
			store.data = value instanceof Uint8Array ? value : new Uint8Array(await value.arrayBuffer());
			store.meta = options;
			return { etag: 'etag-1', uploaded: new Date() };
		},
	};

	const result = await putApprovedRenderedMedia(bucket, {
		wrappedId: 'wrap_test1',
		kind: 'card',
		body: minimalPng,
	});

	assert.equal(result.key, 'w/wrap_test1/card.png');
	assert.equal(store.key, result.key);
	assert.equal(store.meta.httpMetadata.contentType, 'image/png');
});

test('fixture mp4/png paths validate when present', () => {
	const root = new URL('../fixtures/', import.meta.url);
	for (const [kind, file] of [
		['video', 'wrapped.mp4'],
		['card', 'card.png'],
	]) {
		try {
			const bytes = readFileSync(new URL(file, root));
			validateApprovedMediaBytes(kind, bytes, undefined);
		} catch (err) {
			if (err.code === 'ENOENT') continue;
			throw err;
		}
	}
});