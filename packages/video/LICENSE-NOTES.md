# Remotion license notes (@agent-unwrapped/video)

This package depends on [Remotion](https://www.remotion.dev/) (`remotion`, `@remotion/cli`). Remotion is **not** MIT-licensed like the rest of Agent Unwrapped.

## Summary (not legal advice)

Per [Remotion’s license FAQ](https://www.remotion.dev/docs/license/faq):

| Situation | License |
| --- | --- |
| Individual use (personal or commercial) | **Free License** |
| Organization or team with **≤ 3 people** (including single-person companies) | **Free License** |
| Non-profit / not-for-profit | **Free License** |
| Organization with **more than 3 employees** | **Company License** required |
| Evaluation without commercial deployment | **Free License** |

Company License pricing and terms: [Remotion license & pricing](https://www.remotion.dev/docs/license/pricing).

## Agent Wrapped product use

Agent Wrapped uses Remotion **only inside this package** to render **MP4 exports of a user’s own Wrapped recap** (cinematic video output for the product). We are **not** reselling Remotion, redistributing Remotion as a standalone SDK, or offering a general-purpose video-editing API to third parties.

- **Eligible teams (≤ 3 people):** Free License covers commercial use of Agent Wrapped, including MP4 export, subject to Remotion’s terms.
- **Larger organizations:** Obtain a Remotion **Company License** before shipping Agent Wrapped video export to production. Confirm whether your deployment counts as manual/on-demand rendering vs. automated rendering under [Remotion for Creators vs. Automators](https://www.remotion.dev/docs/license/faq#how-much-does-a-company-license-cost).

## Dependency isolation

Remotion and React are declared **only** in `packages/video/package.json` so the CLI and other workspace packages do not pull Remotion unless video features are installed and invoked.

## References

- [Remotion LICENSE](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md)
- [License FAQ](https://www.remotion.dev/docs/license/faq)
- [Terms](https://www.remotion.dev/docs/terms)