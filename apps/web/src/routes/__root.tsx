import type { ReactNode } from 'react';
import { Outlet, Scripts, createRootRoute, HeadContent } from '@tanstack/react-router';
import { tokens } from '@agent-unwrapped/design';
import '../styles.css';

const c = tokens.colors;

export const Route = createRootRoute({
  head: () => ({
    links: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { name: 'theme-color', content: c.background },
      { title: 'Agent Wrapped' },
    ],
  }),
  component: RootComponent,
});

function RootComponent() {
  return (
    <RootDocument>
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
      <body
        style={{
          margin: 0,
          background: c.background,
          color: c.text,
          fontFamily: tokens.typography.fontSans,
          minHeight: '100vh',
        }}
      >
        {children}
        <Scripts />
      </body>
    </html>
  );
}