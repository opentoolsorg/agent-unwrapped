# Audio placeholders (Agent Wrapped video)

These files are **procedural, royalty-free sine/noise tones** generated locally. They exist so Phase 2 video work can mux audio in sync with the deterministic scene timeline before original stems exist.

## Regenerating

From the repository root:

```bash
node packages/video/src/audio/generate-procedural-wav.mjs
```

Do not commit third-party music unless you have a license on file for the project.

## Final music may be user-specific

During CLI onboarding, users can choose **Include music: Yes / No** (see product plan). The shipped MP4 may therefore use:

1. **These placeholders** for development, tests, and demos without licensed stems.
2. **User-generated or user-selected instrumental tracks** produced at render time (e.g. preferences from onboarding, future `--music` path, or a generated score when that pipeline exists).

Scene components and Remotion should treat `packages/video/src/audio/soundtrack-hooks.mjs` and `sfx-markers.mjs` as the **timing source of truth**; swap `placeholderAsset` paths at mux time without changing frame durations.

## Manifest

`manifest.json` maps hook and SFX ids to files in this folder. Authoring metadata lives under `packages/video/src/audio/`.