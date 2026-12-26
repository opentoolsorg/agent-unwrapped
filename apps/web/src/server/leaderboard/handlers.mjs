import { leaderboardSubmissionSchema } from '@agent-unwrapped/shared';
import { removeEntry, saveEntry } from './store.mjs';

const MAX_BODY_BYTES = 8 * 1024;

function json(body, status = 200) {
  return Response.json(body, { status, headers: { 'cache-control': 'no-store' } });
}

async function isRateLimited(request, limiter) {
  const key = request.headers.get('cf-connecting-ip') ?? 'unknown';
  const { success } = await limiter.limit({ key });
  return !success;
}

/** Stops reading at the limit, because the content-length header can be missing or wrong. */
async function readSmallJson(request) {
  const decoder = new TextDecoder();
  let size = 0;
  let text = '';
  for await (const chunk of request.body ?? []) {
    size += chunk.byteLength;
    if (size > MAX_BODY_BYTES) return null;
    text += decoder.decode(chunk, { stream: true });
  }
  try {
    return JSON.parse(text + decoder.decode());
  } catch {
    return null;
  }
}

export async function handleSubmit(request, { DB, LEADERBOARD_LIMITER }) {
  if (await isRateLimited(request, LEADERBOARD_LIMITER)) return json({ error: 'Too many requests. Try again in a minute.' }, 429);
  const parsed = leaderboardSubmissionSchema.safeParse(await readSmallJson(request));
  if (!parsed.success) return json({ error: 'The leaderboard entry is not valid.' }, 400);
  if (!(await saveEntry(DB, parsed.data))) return json({ error: 'This entry belongs to another machine.' }, 403);
  return json({ url: new URL(`/w/${parsed.data.id}`, request.url).href });
}

export async function handleRemove(request, id, { DB, LEADERBOARD_LIMITER }) {
  if (await isRateLimited(request, LEADERBOARD_LIMITER)) return json({ error: 'Too many requests. Try again in a minute.' }, 429);
  const ownerToken = request.headers.get('authorization')?.replace(/^Bearer /, '');
  if (!ownerToken || !(await removeEntry(DB, id, ownerToken))) return json({ error: 'Entry not found.' }, 404);
  return json({ removed: true });
}
