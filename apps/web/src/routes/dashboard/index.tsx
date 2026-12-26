import { createFileRoute, Link } from '@tanstack/react-router';
import type { PublishedWrappedSummary } from '../../server/moderation/index.ts';
import { loadDashboardPublished } from './-server.ts';

export const Route = createFileRoute('/dashboard/')({
  component: DashboardIndex,
  loader: async () => ({ items: await loadDashboardPublished() }),
});

function DashboardIndex() {
  const { items } = Route.useLoaderData();

  return (
    <main style={{ fontFamily: 'system-ui', maxWidth: 720, margin: '2rem auto', padding: '0 1rem' }}>
      <h1>Your published Wrapped</h1>
      <p style={{ color: '#555' }}>
        Manage community listings. Unpublish removes you from the gallery; delete is permanent.
      </p>
      {items.length === 0 ? (
        <p>No published Wrapped yet.</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {items.map((item: PublishedWrappedSummary) => (
            <li
              key={item.id}
              style={{
                border: '1px solid #e5e5e5',
                borderRadius: 8,
                padding: '1rem',
                marginBottom: '0.75rem',
              }}
            >
              <strong>{item.displayName}</strong>{' '}
              <span style={{ color: '#666' }}>@{item.handle}</span>
              <div style={{ fontSize: 14, color: '#666', marginTop: 4 }}>
                {item.visibility} · {item.archetype ?? 'Wrapped'}
              </div>
              <Link
                to="/dashboard/$wrappedId"
                params={{ wrappedId: item.id }}
                style={{ display: 'inline-block', marginTop: 8 }}
              >
                Manage
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}