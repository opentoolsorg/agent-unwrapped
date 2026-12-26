import tokens from './tokens.json' with { type: 'json' };

const { video, color, typography, motion, layout, spacing } = tokens;

export const VIDEO_FORMATS = Object.freeze({ ...video.formats });

export function getVideoFormat(id) {
  const format = video.formats[id];
  if (!format) {
    throw new RangeError(`Unknown video format: ${id}`);
  }
  return format;
}

export function getSafeArea(formatId) {
  const area = video.safeArea[formatId];
  if (!area) {
    throw new RangeError(`No safe area for format: ${formatId}`);
  }
  return { ...area };
}

/** Frame count at 60 FPS (primary) for a millisecond duration. */
export function msToFrames(ms, fps = video.fps) {
  return Math.round((ms / 1000) * fps);
}

/**
 * Bundle consumed by Remotion compositions (Phase 2 video package).
 * Values are JSON-serializable primitives for `inputProps` or static files.
 */
export function videoTheme() {
  return {
    meta: tokens.meta,
    color: {
      background: color.background,
      surface: color.surface,
      ink: color.ink,
      muted: color.muted,
      hot: color.hot,
      lime: color.lime,
      cyan: color.cyan,
      violet: color.violet,
      amber: color.amber,
      chart: [...color.chart],
      gradientBrand: [...color.gradientBrand],
    },
    typography: {
      fontSans: typography.fontSans,
      fontMono: typography.fontMono,
      weight: { ...typography.weight },
      scale: {
        kicker: typography.scale.sm,
        stat: typography.scale.huge,
        headline: typography.scale.hero,
        body: typography.scale.base,
      },
    },
    motion: {
      fps: video.fps,
      fpsFallback: video.fpsFallback,
      duration: { ...motion.duration },
      easing: { ...motion.easing },
      sceneDurationMs: { ...video.sceneDurationMs },
    },
    layout: {
      radiusMd: layout.radiusMd,
      shareCard: { ...layout.shareCard },
    },
    spacing: {
      slideGap: spacing.slideGap,
      stagePaddingX: spacing.stagePaddingX,
      stagePaddingY: spacing.stagePaddingY,
    },
    formats: VIDEO_FORMATS,
    safeArea: { ...video.safeArea },
  };
}

export { tokens };