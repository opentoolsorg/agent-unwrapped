import { useState } from 'react';

const setupCommand = 'npx agent-unwrapped';

export function CopyInstallCommand() {
  const [status, setStatus] = useState<'idle' | 'copied' | 'manual'>('idle');

  async function copy() {
    try {
      await navigator.clipboard.writeText(setupCommand);
      setStatus('copied');
    } catch {
      setStatus('manual');
    }
  }

  return (
    <div className="aw-copy">
      <div className="aw-copy-row">
        <span aria-hidden="true" className="aw-terminal-label">›_ npx agent-unwrapped</span>
        <button type="button" className="aw-copy-btn" onClick={copy}>
          Copy command <span aria-hidden="true">→</span>
        </button>
      </div>
      <span className="aw-copy-status" role="status">
        {status === 'copied' ? 'Copied. Paste the command into your terminal.' : null}
      </span>
      {status === 'manual' && (
        <textarea className="aw-command-fallback" aria-label="Setup command" readOnly value={setupCommand} onFocus={(event) => event.currentTarget.select()} />
      )}
    </div>
  );
}
