import { z } from 'zod';

export const abuseReportReasonSchema = z.enum([
  'spam',
  'harassment',
  'impersonation',
  'malware_or_phishing',
  'privacy_violation',
  'other',
]);

export type AbuseReportReason = z.infer<typeof abuseReportReasonSchema>;

export const abuseReportInputSchema = z.object({
  wrappedId: z.string().min(1),
  reason: abuseReportReasonSchema,
  details: z.string().max(2000).optional(),
  /** Set when reporter is signed in; anonymous reports allowed at handler discretion */
  reporterUserId: z.string().optional(),
});

export type AbuseReportInput = z.infer<typeof abuseReportInputSchema>;

export const unpublishInputSchema = z.object({
  wrappedId: z.string().min(1),
});

export const deleteWrappedInputSchema = z.object({
  wrappedId: z.string().min(1),
  confirmHandle: z.string().min(1),
});

export type ModerationResult =
  | { ok: true; wrappedId: string; status: 'unpublished' | 'deleted' | 'reported' }
  | { ok: false; code: ModerationErrorCode; message: string };

export type ModerationErrorCode =
  | 'not_found'
  | 'forbidden'
  | 'already_unpublished'
  | 'confirm_mismatch'
  | 'rate_limited'
  | 'stub_only';

/** Owner session — GitHub OAuth fills this in Phase 4 */
export interface ModerationActor {
  userId: string;
  githubLogin?: string;
}

export interface PublishedWrappedSummary {
  id: string;
  handle: string;
  displayName: string;
  visibility: 'public' | 'unlisted';
  publishedAt: string;
  archetype?: string;
}