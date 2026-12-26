import tokens from '@agent-unwrapped/design/tokens.json'

type CopyBlockProps = {
  command: string
  label?: string
}

export function CopyBlock({ command, label = 'Copy command' }: CopyBlockProps) {
  return (
    <div
      style={{
        margin: '1.25rem 0',
        borderRadius: tokens.layout.radiusMd,
        background: tokens.colors.surface,
        border: `1px solid ${tokens.colors.accentDim}`,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          padding: '0.75rem 1rem',
        }}
      >
        <pre
          style={{
            margin: 0,
            fontFamily: tokens.typography.fontMono,
            fontSize: tokens.typography.scale.sm,
            color: tokens.colors.text,
            overflowX: 'auto',
          }}
        >
          <code>{command}</code>
        </pre>
        <button
          type="button"
          onClick={() => {
            void navigator.clipboard.writeText(command)
          }}
          style={{
            flexShrink: 0,
            fontFamily: tokens.typography.fontSans,
            fontSize: tokens.typography.scale.xs,
            padding: '0.4rem 0.75rem',
            borderRadius: tokens.layout.radiusSm,
            border: `1px solid ${tokens.colors.muted}`,
            background: 'transparent',
            color: tokens.colors.muted,
            cursor: 'pointer',
          }}
        >
          {label}
        </button>
      </div>
    </div>
  )
}