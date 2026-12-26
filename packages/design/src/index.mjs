import tokens from './tokens.json' with { type: 'json' };

export { tokens };
export default tokens;

export {
  CSS_PREFIX,
  storyRootBlock,
  storyRootVariables,
  toCssCustomProperties,
  toCssRootBlock,
} from './css.mjs';

export {
  VIDEO_FORMATS,
  getSafeArea,
  getVideoFormat,
  msToFrames,
  videoTheme,
} from './video.mjs';

const { color } = tokens;

/** Bar / donut segment colors (story agent breakdown). */
export function chartPalette() {
  return [...color.chart];
}

/** Resolve brand color for a collector agent id. */
export function agentColor(agentId) {
  const key = String(agentId ?? '').toLowerCase();
  return color.agents[key] ?? color.agents.default;
}

/** Four-step heatmap scale (calendar slide). */
export function heatmapScale() {
  return [...color.heatmap];
}

/** CSS `linear-gradient(90deg, …)` for kinetic headlines. */
export function brandGradient(direction = '90deg') {
  return `linear-gradient(${direction}, ${color.gradientBrand.join(', ')})`;
}

/** Body background matching the story stage wrapper. */
export function stageBackground() {
  const { gradientHero } = color;
  const purple = gradientHero.purple;
  const teal = gradientHero.teal;
  return [
    `radial-gradient(circle at ${purple.at}, ${purple.color} 0, ${purple.fadeTo} ${purple.fadeAt})`,
    `radial-gradient(circle at ${teal.at}, ${teal.color} 0, ${teal.fadeTo} ${teal.fadeAt})`,
  ].join(', ');
}