import { useCallback, useEffect, useMemo, useState } from 'react';
import { buildCaptions, buildCaptionsFromHeadline } from '@agent-unwrapped/core/captions';
import { buildPlatformShareUrl, captionsSafeForStory, composeShareMessage } from '@agent-unwrapped/shared';
import '../../components/share/share.css';

type HeadlineEntry = {
  tokens: number;
  cost: number;
  activeDays: number;
  sessions: number;
  agents: Array<{ id: string; tokens: number }>;
  updatedAt?: number;
  archetype?: string;
  name?: string;
};

type ShareBarProps = {
  pageUrl: string;
  story?: Record<string, unknown>;
  headline?: HeadlineEntry;
  title?: string;
  downloadVideoHref?: string | null;
  downloadCardHref?: string | null;
  compact?: boolean;
};

const PLATFORMS = [
  { id: 'twitter', label: 'X' },
  { id: 'linkedin', label: 'LinkedIn' },
  { id: 'threads', label: 'Threads' },
  { id: 'bluesky', label: 'Bluesky' },
  { id: 'reddit', label: 'Reddit' },
  { id: 'whatsapp', label: 'WhatsApp' },
] as const;

export function ShareBar({
  pageUrl,
  story,
  headline,
  title,
  downloadVideoHref,
  downloadCardHref,
  compact = false,
}: ShareBarProps) {
  const captions = useMemo(() => {
    if (story) {
      return captionsSafeForStory(story as { private?: boolean }, buildCaptions(story as Parameters<typeof buildCaptions>[0]));
    }
    if (headline) return buildCaptionsFromHeadline(headline);
    return buildCaptions({ totals: {}, agents: [], highlights: {}, generatedAt: Date.now() });
  }, [headline, story]);
  const [text, setText] = useState(captions.twitter);
  const [copyState, setCopyState] = useState<'idle' | 'link' | 'caption'>('idle');
  const [canNativeShare, setCanNativeShare] = useState(false);

  useEffect(() => {
    setCanNativeShare(typeof navigator !== 'undefined' && typeof navigator.share === 'function');
  }, []);

  const shareTitle = title ?? captions.default.slice(0, 120);

  const openShare = useCallback(
    (platform: (typeof PLATFORMS)[number]['id']) => {
      const href = buildPlatformShareUrl(platform, { text, url: pageUrl, title: shareTitle });
      window.open(href, '_blank', 'noopener,noreferrer');
    },
    [pageUrl, shareTitle, text],
  );

  const copyLink = useCallback(async () => {
    await navigator.clipboard.writeText(pageUrl);
    setCopyState('link');
    setTimeout(() => setCopyState('idle'), 1400);
  }, [pageUrl]);

  const copyCaption = useCallback(async () => {
    await navigator.clipboard.writeText(composeShareMessage(text, pageUrl));
    setCopyState('caption');
    setTimeout(() => setCopyState('idle'), 1400);
  }, [pageUrl, text]);

  const nativeShare = useCallback(async () => {
    if (!navigator.share) return;
    try {
      await navigator.share({ title: shareTitle, text, url: pageUrl });
    } catch {
      /* user cancelled */
    }
  }, [pageUrl, shareTitle, text]);

  return (
    <section className={`aw-share${compact ? ' aw-share-compact' : ''}`} aria-label="Share and download">
      {!compact && (
        <label className="aw-share-label">
          Caption
          <textarea value={text} rows={3} onChange={(event) => setText(event.target.value)} />
        </label>
      )}
      <div className="aw-share-actions">
        {PLATFORMS.map((platform) => (
          <button key={platform.id} type="button" onClick={() => openShare(platform.id)}>
            {platform.label}
          </button>
        ))}
        <button type="button" onClick={copyLink}>{copyState === 'link' ? 'Copied!' : 'Copy link'}</button>
        {!compact && (
          <button type="button" onClick={copyCaption}>{copyState === 'caption' ? 'Copied!' : 'Copy caption'}</button>
        )}
        {canNativeShare && (
          <button type="button" onClick={nativeShare}>Share…</button>
        )}
        {downloadCardHref && (
          <a href={downloadCardHref} download>Download card</a>
        )}
        {downloadVideoHref && (
          <a href={downloadVideoHref} download>Download video</a>
        )}
      </div>
      {!compact && (
        <p className="aw-share-hint">
          Attach your exported MP4 and card image when posting to X or LinkedIn — intent links cannot upload files for you.
        </p>
      )}
    </section>
  );
}