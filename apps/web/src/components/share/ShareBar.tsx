import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { buildCaptions, buildCaptionsFromHeadline } from '@agent-unwrapped/core/captions';
import { buildPlatformShareUrl, captionsSafeForStory } from '@agent-unwrapped/shared';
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

type SaveFormat = { id: string; label: string; ratio: string; hint: string; href: string | null; downloadName: string };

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
  const [linkCopied, setLinkCopied] = useState(false);
  const [sheet, setSheet] = useState<'share' | 'save' | null>(null);
  const [savePick, setSavePick] = useState('card');
  const [canNativeShare, setCanNativeShare] = useState(false);

  useEffect(() => {
    setCanNativeShare(typeof navigator !== 'undefined' && typeof navigator.share === 'function');
  }, []);

  const shareTitle = title ?? captions.default.slice(0, 120);

  const saveFormats: SaveFormat[] = useMemo(
    () => [
      {
        id: 'story',
        label: 'Story',
        ratio: '9:16',
        hint: 'Best for portrait video posts',
        href: downloadVideoHref,
        downloadName: 'wrapped-portrait.mp4',
      },
      {
        id: 'feed',
        label: 'Feed',
        ratio: '4:5',
        hint: 'Best for LinkedIn and Instagram feed',
        href: downloadVideoHref,
        downloadName: 'wrapped-feed.mp4',
      },
      {
        id: 'card',
        label: 'Card',
        ratio: 'PNG',
        hint: 'Still share card image',
        href: downloadCardHref,
        downloadName: 'agent-wrapped-card.png',
      },
    ],
    [downloadCardHref, downloadVideoHref],
  );

  const activeSave = saveFormats.find((f) => f.id === savePick) ?? saveFormats[2];

  const openShare = useCallback(async () => {
    if (canNativeShare) {
      try {
        await navigator.share({ title: shareTitle, text, url: pageUrl });
        return;
      } catch {
        /* sheet fallback */
      }
    }
    setSheet('share');
  }, [canNativeShare, pageUrl, shareTitle, text]);

  const openPlatform = useCallback(
    (platform: (typeof PLATFORMS)[number]['id']) => {
      const href = buildPlatformShareUrl(platform, { text, url: pageUrl, title: shareTitle });
      window.open(href, '_blank', 'noopener,noreferrer');
    },
    [pageUrl, shareTitle, text],
  );

  const copyLink = useCallback(async () => {
    await navigator.clipboard.writeText(pageUrl);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 1400);
  }, [pageUrl]);

  const sheetNode = sheet ? (
    <SheetBackdrop onClose={() => setSheet(null)}>
      {sheet === 'share' ? (
        <ShareSheetContent
          text={text}
          setText={setText}
          linkCopied={linkCopied}
          onCopyLink={copyLink}
          onPlatform={openPlatform}
          onClose={() => setSheet(null)}
        />
      ) : (
        <SaveSheetContent
          formats={saveFormats}
          savePick={savePick}
          setSavePick={setSavePick}
          activeSave={activeSave}
          onClose={() => setSheet(null)}
        />
      )}
    </SheetBackdrop>
  ) : null;

  if (compact) {
    return (
      <div className="aw-ending-compact">
        <button type="button" className="aw-ending-cta primary" onClick={openShare}>Share</button>
        <button type="button" className="aw-ending-cta outline" onClick={() => setSheet('save')}>Save</button>
        {sheetNode}
      </div>
    );
  }

  return (
    <section className="aw-ending" aria-label="Share and download">
      <div className="aw-ending-primary">
        <button type="button" className="aw-ending-cta primary" onClick={openShare}>Share</button>
        <button type="button" className="aw-ending-cta outline" onClick={() => setSheet('save')}>Save image</button>
      </div>
      <div className="aw-ending-secondary">
        <a className="aw-ending-link make" href="/">Make yours →</a>
        <button type="button" className="aw-ending-link subtle" onClick={() => void copyLink()}>
          {linkCopied ? 'Link copied ✓' : 'Copy link'}
        </button>
      </div>
      <p className="aw-ending-note">
        The link opens your Wrapped preview. Attach exported MP4 and card when posting to X or LinkedIn.
      </p>
      {sheetNode}
    </section>
  );
}

function SheetBackdrop({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  return (
    <div className="aw-sheet-root">
      <button type="button" className="aw-sheet-backdrop" aria-label="Close" onClick={onClose} />
      {children}
    </div>
  );
}

function ShareSheetContent({
  text,
  setText,
  linkCopied,
  onCopyLink,
  onPlatform,
  onClose,
}: {
  text: string;
  setText: (v: string) => void;
  linkCopied: boolean;
  onCopyLink: () => void;
  onPlatform: (id: (typeof PLATFORMS)[number]['id']) => void;
  onClose: () => void;
}) {
  return (
    <div className="aw-sheet" role="dialog" aria-label="Share">
      <button type="button" className="aw-sheet-close" onClick={onClose} aria-label="Close">×</button>
      <p className="aw-sheet-kicker">Post your link</p>
      <label className="aw-share-label">
        Caption
        <textarea value={text} rows={3} onChange={(e) => setText(e.target.value)} />
      </label>
      <div className="aw-share-grid" id="sharebar">
        {PLATFORMS.map((platform) => (
          <button key={platform.id} type="button" onClick={() => onPlatform(platform.id)}>
            {platform.label}
          </button>
        ))}
      </div>
      <button type="button" className="aw-sheet-action" onClick={onCopyLink}>
        {linkCopied ? 'Link copied ✓' : 'Copy link'}
      </button>
      <p className="aw-sheet-note">
        Platform buttons use your caption plus the Wrapped URL. Upload video and card separately on X and LinkedIn.
      </p>
    </div>
  );
}

function SaveSheetContent({
  formats,
  savePick,
  setSavePick,
  activeSave,
  onClose,
}: {
  formats: SaveFormat[];
  savePick: string;
  setSavePick: (id: string) => void;
  activeSave: SaveFormat;
  onClose: () => void;
}) {
  return (
    <div className="aw-sheet" role="dialog" aria-label="Save image">
      <button type="button" className="aw-sheet-close" onClick={onClose} aria-label="Close">×</button>
      <p className="aw-sheet-kicker">Save image</p>
      <div className="aw-save-tiles">
        {formats.map((f) => (
          <button
            key={f.id}
            type="button"
            className={savePick === f.id ? 'on' : undefined}
            onClick={() => setSavePick(f.id)}
          >
            <b>{f.label}</b>
            <small>{f.ratio}</small>
          </button>
        ))}
      </div>
      <p className="aw-sheet-note">{activeSave.hint}</p>
      {activeSave.href ? (
        <a className="aw-sheet-action" href={activeSave.href} download={activeSave.downloadName}>
          Download {activeSave.label.toLowerCase()}
        </a>
      ) : (
        <p className="aw-sheet-note">Export locally with <code>npx agent-unwrapped --export</code> for video files.</p>
      )}
    </div>
  );
}