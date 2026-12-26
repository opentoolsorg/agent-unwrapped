# @agent-unwrapped/design

Shared visual tokens for **Agent Wrapped** interactive story HTML and cinematic video (Remotion). The default theme matches the neon, portrait-first story template: dark void background, hot pink / lime / cyan accents, Inter typography, and 9:16-safe layout constants.

## Install

This package is a workspace dependency of `agent-unwrapped`:

```bash
npm install @agent-unwrapped/design
```

## Quick start

```js
import {
  tokens,
  storyRootBlock,
  chartPalette,
  agentColor,
  videoTheme,
  getVideoFormat,
} from '@agent-unwrapped/design';

// Drop into <style> in story HTML
const css = storyRootBlock(':root');

// Charts and agent pills
chartPalette(); // ['#ff4d9d', '#52e5ff', …]
agentColor('claude'); // '#d97757'

// Remotion / video package (Phase 2)
const theme = videoTheme();
const portrait = getVideoFormat('portrait'); // 1080×1920
```

## Exports

| Import | Use |
| --- | --- |
| `@agent-unwrapped/design` | `tokens`, helpers (`chartPalette`, `agentColor`, `brandGradient`, …) |
| `@agent-unwrapped/design/tokens.json` | Raw JSON for build pipelines or non-JS consumers |
| `@agent-unwrapped/design/css` | `toCssRootBlock`, `storyRootBlock`, `toCssCustomProperties` |
| `@agent-unwrapped/design/video` | `videoTheme`, `getVideoFormat`, `getSafeArea`, `msToFrames` |

## Token groups

### Color

Semantic foreground (`ink`, `muted`), surfaces (`background`, `surface`, `panel`), accent spectrum (`hot`, `lime`, `cyan`, `violet`, `amber`), per-agent overrides under `color.agents`, chart and heatmap arrays, and gradient stops for hero background, share cards, and kinetic type.

### Typography

Inter-based stacks, weight steps (600 / 800 / 950), letter-spacing for kickers and display type, and a responsive `scale` (`huge`, `hero`, `display`) aligned with story slide classes.

### Motion

Durations (`slide` 420ms, `progress` 5s, `ambient` 7s), easing curves, keyframe definitions for slide-in and orb float, and `reducedMotion.disable` hints for `prefers-reduced-motion`.

### Spacing

A rem scale plus story-specific stage padding (`stagePaddingX/Y`) and `slideGap`.

### Layout

Corner radii, max stage dimensions (520×920), share-card pixel size (540×675), and breakpoints.

### Video (no Remotion dependency)

`video.formats.portrait` (1080×1920) and `feed` (1080×1350), 60 FPS with 30 FPS fallback, per-format safe areas, and suggested scene durations in milliseconds. Use `videoTheme()` to pass a single object into future compositions.

## CSS custom properties

`toCssRootBlock()` emits flattened `--aw-*` variables from the full token tree (skips `meta`). For parity with the existing story template, `storyRootBlock()` emits the shorter `--bg`, `--hot`, `--lime`, … set.

```js
import { toCssRootBlock } from '@agent-unwrapped/design/css';

document.head.insertAdjacentHTML(
  'beforeend',
  `<style>${toCssRootBlock()}</style>`,
);
```

## Story integration (planned)

`packages/story` can import `storyRootBlock()` and replace hard-coded `:root` variables in `template/story.html` in a follow-up PR. This package only defines the canonical values.

## Video integration (planned)

`packages/video` should import `videoTheme`, `getVideoFormat`, and `msToFrames` when Remotion lands. No FFmpeg or Remotion packages are required here.

## Development

```bash
npm run build -w @agent-unwrapped/design
```

Build runs token tests and a sanity check.