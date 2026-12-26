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
  const blue = gradientHero.blue;
  const violet = gradientHero.violet;
  return [
    `radial-gradient(circle at ${blue.at}, ${blue.color} 0, ${blue.fadeTo} ${blue.fadeAt})`,
    `radial-gradient(circle at ${violet.at}, ${violet.color} 0, ${violet.fadeTo} ${violet.fadeAt})`,
  ].join(', ');
}

/** Web/marketing semantic palette (GitUnwrapped-inspired chrome). */
export function webColors() {
  return tokens.colors;
}