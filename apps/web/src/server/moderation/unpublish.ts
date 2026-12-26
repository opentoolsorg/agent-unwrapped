import { unpublishInputSchema, type ModerationActor, type ModerationResult } from './types.ts';
import { unpublishWrapped as unpublishInStore } from './stub-store.ts';

/**
 * Remove a Wrapped from the public community gallery (keeps unlisted link until deleted).
 * D1 + R2 persistence lands in P4-3 / P4-4.
 */
export function unpublishWrapped(
  actor: ModerationActor,
  input: unknown,
): ModerationResult {
  const parsed = unpublishInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, code: 'stub_only', message: parsed.error.message };
  }
  return unpublishInStore(actor, parsed.data.wrappedId);
}