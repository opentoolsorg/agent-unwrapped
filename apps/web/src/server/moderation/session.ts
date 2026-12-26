import type { ModerationActor } from './types.ts';

/**
 * Stub session for dashboard development until GitHub OAuth (P4-1).
 * Replace with real session lookup from the Worker binding.
 */
export function getStubModerationActor(): ModerationActor {
  return { userId: 'user-stub-1', githubLogin: 'demo-dev' };
}

export function requireModerationActor(_request?: Request): ModerationActor {
  return getStubModerationActor();
}