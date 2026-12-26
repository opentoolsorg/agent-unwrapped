import skillSource from '../../../../skill.md?raw'

import { mirrorSkillMarkdown } from './mirror-skill-md.mjs'
import { getSiteUrl } from './site-url'

export function getSkillMarkdown(): string {
  return mirrorSkillMarkdown(skillSource, getSiteUrl())
}