import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { abuseReportReasonSchema } from '../../server/moderation/index.ts';
import { submitDashboardAbuseReport } from './-server.ts';

const REASON_LABELS: Record<string, string> = {
  spam: 'Spam or misleading',
  harassment: 'Harassment or hate',
  impersonation: 'Impersonation',
  malware_or_phishing: 'Malware or phishing',
  privacy_violation: 'Privacy violation',
  other: 'Other',
};

export const Route = createFileRoute('/dashboard/report/$wrappedId')({
  component: DashboardAbuseReport,
});

function DashboardAbuseReport() {
  const { wrappedId } = Route.useParams();
  const [reason, setReason] = useState<string>('spam');
  const [details, setDetails] = useState('');
  const [status, setStatus] = useState<string | null>(null);

  return (
    <main style={{ fontFamily: 'system-ui', maxWidth: 520, margin: '2rem auto', padding: '0 1rem' }}>
      <h1>Report abuse</h1>
      <p style={{ color: '#555', fontSize: 14 }}>
        Stub form for moderator queue (Wrapped <code>{wrappedId}</code>). Public gallery will link here
        in Phase 3.
      </p>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setStatus(null);
          if (!abuseReportReasonSchema.safeParse(reason).success) {
            setStatus('Pick a valid reason.');
            return;
          }
          const result = await submitDashboardAbuseReport({
            data: { wrappedId, reason, details: details || undefined },
          });
          setStatus(result.ok ? 'Report submitted. Thank you.' : result.message);
        }}
      >
        <label style={{ display: 'block', marginTop: 12 }}>
          Reason
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            style={{ display: 'block', width: '100%', marginTop: 4, padding: 8 }}
          >
            {abuseReportReasonSchema.options.map((value) => (
              <option key={value} value={value}>
                {REASON_LABELS[value] ?? value}
              </option>
            ))}
          </select>
        </label>
        <label style={{ display: 'block', marginTop: 12 }}>
          Details (optional)
          <textarea
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            rows={4}
            maxLength={2000}
            style={{ display: 'block', width: '100%', marginTop: 4, padding: 8 }}
          />
        </label>
        <button type="submit" style={{ marginTop: 16 }}>
          Submit report
        </button>
      </form>
      {status ? (
        <p role="status" style={{ marginTop: '1rem' }}>
          {status}
        </p>
      ) : null}
    </main>
  );
}