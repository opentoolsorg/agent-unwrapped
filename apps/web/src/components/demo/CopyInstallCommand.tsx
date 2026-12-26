import { useCallback, useState } from 'react';
import './copy-command.css';

export const INSTALL_COMMAND = 'npx agent-unwrapped';

export function CopyInstallCommand() {
  const [status, setStatus] = useState('');

  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(INSTALL_COMMAND);
      setStatus('Copied to clipboard');
      window.setTimeout(() => setStatus(''), 2000);
    } catch {
      setStatus('Select and copy manually');
    }
  }, []);

  return (
    <div className="aw-copy">
      <span className="aw-copy-label">Run locally</span>
      <div className="aw-copy-row">
        <code className="aw-copy-code" id="aw-install-command">
          {INSTALL_COMMAND}
        </code>
        <button type="button" className="aw-copy-btn" onClick={copy} aria-describedby="aw-install-command">
          Copy
        </button>
      </div>
      <span className="aw-copy-status" role="status" aria-live="polite">
        {status}
      </span>
    </div>
  );
}