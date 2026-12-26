import { createFileRoute, useRouter } from '@tanstack/react-router';
import { useState } from 'react';
import {
  deleteDashboardWrapped,
  loadDashboardWrapped,
  unpublishDashboardWrapped,
} from './-server.ts';
import type { ModerationResult } from '../../server/moderation/index.ts';

export const Route = createFileRoute('/dashboard/$wrappedId')({
  component: DashboardWrappedManage,
  loader: async ({ params }) => ({
    wrapped: await loadDashboardWrapped({ data: params.wrappedId }),
  }),
});

function DashboardWrappedManage() {
  const router = useRouter();
  const { wrapped } = Route.useLoaderData();
  const { wrappedId } = Route.useParams();
  const [confirmHandle, setConfirmHandle] = useState('');
  const [message, setMessage] = useState<string | null>(null);

  if (!wrapped) {
    return (
      <main style={{ fontFamily: 'system-ui', margin: '2rem' }}>
        <p>Wrapped not found.</p>
      </main>
    );
  }

  async function run(action: () => Promise<ModerationResult>) {
    setMessage(null);
    const result = await action();
    if (result.ok) {
      setMessage(
        result.status === 'deleted'
          ? 'Permanently deleted.'
          : 'Removed from the community gallery.',
      );
      router.invalidate();
    } else {
      setMessage(result.message);
    }
  }

  return (
    <main style={{ fontFamily: 'system-ui', maxWidth: 640, margin: '2rem auto', padding: '0 1rem' }}>
      <h1>Manage Wrapped</h1>
      <p>
        <strong>{wrapped.displayName}</strong> (@{wrapped.handle})
      </p>
      <p style={{ color: '#666' }}>Visibility: {wrapped.visibility}</p>

      <section style={{ marginTop: '1.5rem' }}>
        <h2>Unpublish</h2>
        <p style={{ fontSize: 14, color: '#555' }}>
          Hides this Wrapped from Explore and community browse. Unlisted links may still work until you
          delete.
        </p>
        <button
          type="button"
          onClick={() => run(() => unpublishDashboardWrapped({ data: wrappedId }))}
        >
          Unpublish from gallery
        </button>
      </section>

      <section style={{ marginTop: '1.5rem', borderTop: '1px solid #eee', paddingTop: '1.5rem' }}>
        <h2>Delete permanently</h2>
        <p style={{ fontSize: 14, color: '#555' }}>
          Deletes the published record and media references. Type <code>{wrapped.handle}</code> to confirm.
        </p>
        <label style={{ display: 'block', marginTop: 8 }}>
          Confirm handle
          <input
            value={confirmHandle}
            onChange={(e) => setConfirmHandle(e.target.value)}
            style={{ display: 'block', width: '100%', marginTop: 4, padding: 8 }}
          />
        </label>
        <button
          type="button"
          style={{ marginTop: 8, color: '#b00020' }}
          onClick={() =>
            run(() =>
              deleteDashboardWrapped({
                data: { wrappedId, confirmHandle },
              }),
            )
          }
        >
          Delete permanently
        </button>
      </section>

      {message ? (
        <p role="status" style={{ marginTop: '1rem', color: '#333' }}>
          {message}
        </p>
      ) : null}
    </main>
  );
}