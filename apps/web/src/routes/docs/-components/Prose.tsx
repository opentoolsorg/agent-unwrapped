import type { ReactNode } from 'react'
import tokens from '@agent-unwrapped/design/tokens.json'

export function Prose({ children }: { children: ReactNode }) {
  return (
    <article
      className="docs-prose"
      style={{
        maxWidth: '42rem',
        fontSize: tokens.typography.scale.base,
      }}
    >
      <style>{`
        .docs-prose h2 {
          font-family: ${tokens.typography.fontDisplay};
          font-size: ${tokens.typography.scale['2xl']};
          font-weight: 400;
          margin: 2.5rem 0 1rem;
          line-height: 1.2;
        }
        .docs-prose h2:first-child {
          margin-top: 0;
        }
        .docs-prose h3 {
          font-size: ${tokens.typography.scale.lg};
          margin: 1.75rem 0 0.75rem;
        }
        .docs-prose p {
          margin: 0 0 1rem;
          color: ${tokens.colors.text};
        }
        .docs-prose ul, .docs-prose ol {
          margin: 0 0 1.25rem;
          padding-left: 1.35rem;
          color: ${tokens.colors.muted};
        }
        .docs-prose li {
          margin-bottom: 0.35rem;
        }
        .docs-prose a {
          color: ${tokens.colors.accent};
        }
        .docs-prose code {
          font-family: ${tokens.typography.fontMono};
          font-size: 0.9em;
          background: ${tokens.colors.surface};
          padding: 0.15em 0.4em;
          border-radius: ${tokens.layout.radiusSm};
        }
        .docs-prose table {
          width: 100%;
          border-collapse: collapse;
          margin: 1rem 0 1.5rem;
          font-size: ${tokens.typography.scale.sm};
        }
        .docs-prose th,
        .docs-prose td {
          text-align: left;
          padding: 0.5rem 0.75rem;
          border-bottom: 1px solid ${tokens.colors.surface};
        }
        .docs-prose th {
          color: ${tokens.colors.muted};
          font-weight: 600;
        }
      `}</style>
      {children}
    </article>
  )
}