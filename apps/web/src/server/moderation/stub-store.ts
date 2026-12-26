import type {
  AbuseReportInput,
  ModerationActor,
  ModerationResult,
  PublishedWrappedSummary,
} from './types.ts';

/** In-memory stub until D1 schema (P4-3) lands. Not durable across Worker isolates. */
const published = new Map<string, PublishedWrappedSummary & { ownerId: string }>();
const abuseReports: Array<AbuseReportInput & { id: string; createdAt: string }> = [];

function seedIfEmpty() {
  if (published.size > 0) return;
  published.set('demo-wrapped-1', {
    id: 'demo-wrapped-1',
    ownerId: 'user-stub-1',
    handle: 'demo-dev',
    displayName: 'Demo Developer',
    visibility: 'public',
    publishedAt: new Date().toISOString(),
    archetype: 'The Orchestrator',
  });
}

seedIfEmpty();

export function listPublishedForOwner(actor: ModerationActor): PublishedWrappedSummary[] {
  seedIfEmpty();
  return [...published.values()]
    .filter((row) => row.ownerId === actor.userId)
    .map(({ ownerId: _ownerId, ...summary }) => summary);
}

export function getPublishedSummary(wrappedId: string): PublishedWrappedSummary | null {
  seedIfEmpty();
  const row = published.get(wrappedId);
  if (!row) return null;
  const { ownerId: _ownerId, ...summary } = row;
  return summary;
}

export function unpublishWrapped(
  actor: ModerationActor,
  wrappedId: string,
): ModerationResult {
  seedIfEmpty();
  const row = published.get(wrappedId);
  if (!row) {
    return { ok: false, code: 'not_found', message: 'Wrapped not found.' };
  }
  if (row.ownerId !== actor.userId) {
    return { ok: false, code: 'forbidden', message: 'You can only unpublish your own Wrapped.' };
  }
  if (row.visibility === 'unlisted') {
    return {
      ok: false,
      code: 'already_unpublished',
      message: 'Already removed from the gallery.',
    };
  }
  row.visibility = 'unlisted';
  published.set(wrappedId, row);
  return { ok: true, wrappedId, status: 'unpublished' };
}

export function deleteWrappedPermanently(
  actor: ModerationActor,
  wrappedId: string,
  confirmHandle: string,
): ModerationResult {
  seedIfEmpty();
  const row = published.get(wrappedId);
  if (!row) {
    return { ok: false, code: 'not_found', message: 'Wrapped not found.' };
  }
  if (row.ownerId !== actor.userId) {
    return { ok: false, code: 'forbidden', message: 'You can only delete your own Wrapped.' };
  }
  if (confirmHandle !== row.handle) {
    return {
      ok: false,
      code: 'confirm_mismatch',
      message: 'Type your handle exactly to confirm permanent deletion.',
    };
  }
  published.delete(wrappedId);
  return { ok: true, wrappedId, status: 'deleted' };
}

export function submitAbuseReport(input: AbuseReportInput): ModerationResult {
  seedIfEmpty();
  if (!published.has(input.wrappedId)) {
    return { ok: false, code: 'not_found', message: 'Wrapped not found.' };
  }
  const id = `report-${abuseReports.length + 1}`;
  abuseReports.push({
    ...input,
    id,
    createdAt: new Date().toISOString(),
  });
  return { ok: true, wrappedId: input.wrappedId, status: 'reported' };
}

/** Test / moderation queue introspection (stub) */
export function listAbuseReportsStub() {
  return [...abuseReports];
}