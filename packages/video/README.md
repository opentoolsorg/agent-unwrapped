# @agent-unwrapped/video

Native **H.264 MP4** export for Agent Wrapped using [Remotion](https://www.remotion.dev/) and **FFmpeg**.

The main CLI loads this package only when you pass `--video`, so a default install stays light (see optional dependency on `@agent-unwrapped/cli`).

## Formats

| File | Composition | Size |
|------|-------------|------|
| `wrapped-portrait.mp4` | Portrait | 1080×1920 |
| `wrapped-feed.mp4` | Feed | 1080×1350 |

Both render at **30 FPS** (~6s) with AAC audio muxed when FFmpeg supports it.

## Requirements

1. **FFmpeg** on your `PATH` ([download](https://ffmpeg.org/download.html)).
2. Install the optional video package when working outside the monorepo:

   ```sh
   npm install @agent-unwrapped/video
   ```

Remotion may download a Chromium build on first render.

## CLI

```sh
npx agent-unwrapped --demo --video --no-open
```

Videos are written next to the HTML output (or into `--export [dir]` when set).

## License

Remotion has a [custom license](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md). See [LICENSE-NOTES.md](./LICENSE-NOTES.md).

## Programmatic API

```js
import { renderStoryVideos } from '@agent-unwrapped/video';

await renderStoryVideos(story, { outputDir: './out', formats: ['portrait', 'feed'] });
```