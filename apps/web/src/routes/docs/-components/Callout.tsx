import type { ReactNode } from 'react'
import tokens from '@agent-unwrapped/design/tokens.json'

type CalloutProps = {
  title: string
  children: ReactNode
  tone?: 'info' | 'positive'
}

export function Callout({ title, children, tone = 'info' }: CalloutProps) {
  const border =
    tone === 'positive' ? tokens.colors.positive : tokens.colors.accent
  return (
    <aside
      style={{
        margin: '1.5rem 0',
        padding: '1rem 1.15rem',
        borderRadius: tokens.layout.radiusMd,
        borderLeft: `3px solid ${border}`,
        background: tokens.colors.surface,
      }}
    >
      <p
        style={{
          margin: '0 0 0.5rem',
          fontWeight: 600,
          color: tokens.colors.text,
        }}
      >
        {title}
      </p>
      <div style={{ margin: 0, color: tokens.colors.muted, fontSize: tokens.typography.scale.sm }}>
        {children}
      </div>
    </aside>
  )
}