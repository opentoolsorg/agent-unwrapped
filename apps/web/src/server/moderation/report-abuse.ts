import {
  abuseReportInputSchema,
  type AbuseReportInput,
  type ModerationResult,
} from './types.ts';
import { submitAbuseReport as submitInStore } from './stub-store.ts';

/**
 * Queue an abuse report for moderator review.
 * Rate limiting and authenticated reporter identity land with OAuth (P4-1).
 */
export function reportAbuse(input: unknown): ModerationResult {
  const parsed = abuseReportInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, code: 'stub_only', message: parsed.error.message };
  }
  const payload: AbuseReportInput = parsed.data;
  return submitInStore(payload);
}

/** HTTP handler shape for `/w/:id` report POST once gallery routes exist (P3-5). */
export async function reportAbuseHttpHandler(request: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { ok: false, code: 'stub_only', message: 'Invalid JSON body.' },
      { status: 400 },
    );
  }
  const result = reportAbuse(body);
  const status = result.ok ? 202 : result.code === 'not_found' ? 404 : 400;
  return Response.json(result, { status });
}