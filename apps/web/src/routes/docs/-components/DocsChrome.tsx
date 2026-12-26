import type { CSSProperties, ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import tokens from '@agent-unwrapped/design/tokens.json'

const nav = [
  { to: '/docs', label: 'Overview', exact: true },
  { to: '/docs/install', label: 'Install' },
  { to: '/docs/privacy', label: 'Privacy & local-first' },
] as const

const shellStyle: CSSProperties = {
  minHeight: '100%',
  background: tokens.colors.background,
  color: tokens.colors.text,
  fontFamily: tokens.typography.fontSans,
  lineHeight: 1.6,
}

const headerStyle: CSSProperties = {
  borderBottom: `1px solid ${tokens.colors.surface}`,
  padding: '1.25rem 1.5rem',
}

const innerStyle: CSSProperties = {
  maxWidth: '72rem',
  margin: '0 auto',
  padding: '0 1.5rem 4rem',
  display: 'grid',
  gap: '2.5rem',
}

export function DocsChrome({ children }: { children: ReactNode }) {
  return (
    <div style={shellStyle}>
      <header style={headerStyle}>
        <div
          style={{
            maxWidth: '72rem',
            margin: '0 auto',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            gap: '1rem',
          }}
        >
          <div>
            <Link
              to="/"
              style={{
                color: tokens.colors.muted,
                fontSize: tokens.typography.scale.sm,
                textDecoration: 'none',
              }}
            >
              Agent Wrapped
            </Link>
            <h1
              style={{
                margin: '0.25rem 0 0',
                fontFamily: tokens.typography.fontDisplay,
                fontSize: tokens.typography.scale['2xl'],
                fontWeight: 400,
              }}
            >
              Documentation
            </h1>
          </div>
          <nav
            aria-label="Docs sections"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.75rem 1.25rem',
              fontSize: tokens.typography.scale.sm,
            }}
          >
            {nav.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={'exact' in item && item.exact ? { exact: true } : undefined}
                activeProps={{
                  style: {
                    color: tokens.colors.accent,
                    fontWeight: 600,
                  },
                }}
                inactiveProps={{
                  style: {
                    color: tokens.colors.muted,
                  },
                }}
                style={{ textDecoration: 'none' }}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <h2 className="visually-hidden">Docs content</h2>
      <div
        style={{
          ...innerStyle,
          gridTemplateColumns: 'minmax(0, 1fr)',
        }}
      >
        <main>{children}</main>
      </div>
    </div>
  )
}