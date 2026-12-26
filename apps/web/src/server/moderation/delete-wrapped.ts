import {
  deleteWrappedInputSchema,
  type ModerationActor,
  type ModerationResult,
} from './types.ts';
import { deleteWrappedPermanently as deleteInStore } from './stub-store.ts';

/**
 * Permanently delete a published Wrapped and its media references.
 * Raw agent logs never touch the server — only approved stats + rendered media.
 */
export function deleteWrappedPermanently(
  actor: ModerationActor,
  input: unknown,
): ModerationResult {
  const parsed = deleteWrappedInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, code: 'stub_only', message: parsed.error.message };
  }
  return deleteInStore(actor, parsed.data.wrappedId, parsed.data.confirmHandle);
}