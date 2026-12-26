import type { CSSProperties, ReactNode } from 'react';
import {
  Link,
  Outlet,
  Scripts,
  createRootRoute,
  HeadContent,
} from '@tanstack/react-router';
import { tokens } from '@agent-unwrapped/design';

const rootStyle = {
  '--bg': tokens.colors.background,
  '--text': tokens.colors.text,
  '--muted': tokens.colors.muted,
  '--accent': tokens.colors.accent,
  fontFamily: tokens.typography.fontSans,
  background: tokens.colors.background,
  color: tokens.colors.text,
  minHeight: '100vh',
} as CSSProperties;

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Agent Wrapped' },
    ],
  }),
  component: RootComponent,
});

function RootComponent() {
  return (
    <RootDocument>
      <header
        style={{
          display: 'flex',
          gap: '1.25rem',
          padding: '1rem 1.5rem',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          fontSize: '0.9rem',
        }}
      >
        <Link to="/" style={{ color: 'inherit', textDecoration: 'none', fontWeight: 600 }}>
          Agent Wrapped
        </Link>
        <Link to="/archetypes" style={{ color: 'var(--muted)', textDecoration: 'none' }}>
          Archetypes
        </Link>
      </header>
      <Outlet />
    </RootDocument>
  );
}

function RootDocument({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body style={rootStyle}>
        {children}
        <Scripts />
      </body>
    </html>
  );
}