import { createServerFn } from '@tanstack/react-start';
import {
  deleteWrappedPermanently,
  listPublishedForOwner,
  getPublishedSummary,
  unpublishWrapped,
  reportAbuse,
  requireModerationActor,
} from '../../server/moderation/index.ts';
import type { ModerationResult, PublishedWrappedSummary } from '../../server/moderation/index.ts';

export const loadDashboardPublished = createServerFn({ method: 'GET' }).handler(
  async (): Promise<PublishedWrappedSummary[]> => {
    const actor = requireModerationActor();
    return listPublishedForOwner(actor);
  },
);

export const loadDashboardWrapped = createServerFn({ method: 'GET' })
  .validator((wrappedId: string) => wrappedId)
  .handler(async ({ data: wrappedId }): Promise<PublishedWrappedSummary | null> => {
    return getPublishedSummary(wrappedId);
  });

export const unpublishDashboardWrapped = createServerFn({ method: 'POST' })
  .validator((wrappedId: string) => wrappedId)
  .handler(async ({ data: wrappedId }): Promise<ModerationResult> => {
    const actor = requireModerationActor();
    return unpublishWrapped(actor, { wrappedId });
  });

export const deleteDashboardWrapped = createServerFn({ method: 'POST' })
  .validator((payload: { wrappedId: string; confirmHandle: string }) => payload)
  .handler(async ({ data }): Promise<ModerationResult> => {
    const actor = requireModerationActor();
    return deleteWrappedPermanently(actor, data);
  });

export const submitDashboardAbuseReport = createServerFn({ method: 'POST' })
  .validator(
    (payload: { wrappedId: string; reason: string; details?: string }) => payload,
  )
  .handler(async ({ data }): Promise<ModerationResult> => {
    const actor = requireModerationActor();
    return reportAbuse({
      wrappedId: data.wrappedId,
      reason: data.reason as import('../../server/moderation/types.ts').AbuseReportReason,
      details: data.details,
      reporterUserId: actor.userId,
    });
  });