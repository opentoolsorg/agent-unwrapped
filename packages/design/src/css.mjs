import tokens from './tokens.json' with { type: 'json' };

/** CSS custom property prefix for Agent Wrapped surfaces. */
export const CSS_PREFIX = 'aw';

function kebab(key) {
  return key.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
}

function prefixName(...segments) {
  return `--${CSS_PREFIX}-${segments.map(kebab).join('-')}`;
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/**
 * Flatten token leaves into `--aw-*` custom properties (string values only).
 */
export function toCssCustomProperties(root = tokens, path = []) {
  const out = {};
  for (const [key, value] of Object.entries(root)) {
    if (key === 'meta') continue;
    const next = [...path, key];
    if (isPlainObject(value)) {
      Object.assign(out, toCssCustomProperties(value, next));
      continue;
    }
    if (typeof value === 'string' || typeof value === 'number') {
      out[prefixName(...next)] = String(value);
    }
  }
  return out;
}

/**
 * `:root { --aw-… }` block for dropping into story HTML or Remotion global styles.
 */
export function toCssRootBlock(options = {}) {
  const { selector = ':root', includeColorScheme = true } = options;
  const vars = toCssCustomProperties();
  const lines = Object.entries(vars).map(([name, value]) => `  ${name}: ${value};`);
  if (includeColorScheme) {
    lines.unshift('  color-scheme: dark;');
  }
  return `${selector} {\n${lines.join('\n')}\n}`;
}

/**
 * Semantic aliases matching the interactive story template variable names.
 */
export function storyRootVariables() {
  const { color, typography, layout, spacing } = tokens;
  return {
    '--bg': color.background,
    '--panel': color.panel,
    '--ink': color.ink,
    '--muted': color.muted,
    '--primary': color.primary,
    '--hot': color.hot,
    '--lime': color.lime,
    '--cyan': color.cyan,
    '--violet': color.violet,
    '--amber': color.amber,
    '--grain-opacity': String(tokens.effects.filmGrain.opacity),
    'font-family': typography.fontSans,
    '--font-mono': typography.fontMono,
    '--radius-stage': layout.radiusStage,
    '--space-stage-x': spacing.stagePaddingX,
    '--space-stage-y': spacing.stagePaddingY,
  };
}

export function storyRootBlock(selector = ':root') {
  const vars = storyRootVariables();
  const lines = Object.entries(vars).map(([name, value]) => `  ${name}: ${value};`);
  lines.unshift('  color-scheme: dark;');
  return `${selector} {\n${lines.join('\n')}\n}`;
}

export { tokens };