# Soundtrack placeholders vs final music

Agent Wrapped targets an **original instrumental** score synced to a **fixed 56s** storyboard (see `scene-timeline.mjs`). This thread wires **hooks** and **SFX markers** to that timeline; it does not ship copyrighted production music in the repository.

## What is committed

- **Timing**: scenes, beds, motifs, and SFX at deterministic millisecond offsets.
- **Assets**: short procedural WAV files under `packages/video/assets/audio/` (regenerate via `generate-procedural-wav.mjs`).

## What may change per user render

Per [Agent Wrapped onboarding](https://agent-wrapped.princepal.dev) (product plan), users choose whether to include music. When they opt in, the **final mux** may replace placeholder beds with:

- User-supplied instrumental files (local path, not uploaded by default).
- A future generated score from approved tooling.
- Continued use of placeholders for unlisted or offline renders.

**Privacy**: raw prompts and agent logs are never uploaded; only rendered MP4/AAC leaves the machine when the user publishes.

## Integration contract (for scene / Remotion threads)

1. Import `buildAudioTimeline()` from `packages/video/src/audio/index.mjs`.
2. Use `scenes` for `<Sequence>` boundaries (`msToFrame` at 60 FPS unless `WRAPPED_FPS_FALLBACK` export mode).
3. Layer `soundtrack.beds` as background audio sequences; fire `sfx` markers at `atMs` (or `sfxWithFrames[].frame`).
4. Override `placeholderAsset` with user music paths when the CLI provides them; **do not** stretch scene durations to fit audio length.