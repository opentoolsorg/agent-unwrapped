import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import test from 'node:test'

import { mirrorSkillMarkdown } from '../apps/web/src/lib/mirror-skill-md.mjs'

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..')
const skillMd = readFileSync(join(repoRoot, 'skill.md'), 'utf8')
const site = 'https://agent-wrapped.princepal.dev'

test('mirrorSkillMarkdown adds canonical site URL', () => {
  const out = mirrorSkillMarkdown(skillMd, site)
  assert.match(out, /\*\*Canonical instructions:\*\* https:\/\/agent-wrapped\.princepal\.dev\/skill\.md/)
  assert.doesNotMatch(
    out,
    /https:\/\/github\.com\/princepal9120\/agent-unwrapped\/skill\.md/,
  )
})

test('mirrorSkillMarkdown updates existing canonical line', () => {
  const raw = `# agent-unwrapped

**Canonical instructions:** https://example.com/old/skill.md

Body
`
  const out = mirrorSkillMarkdown(raw, site)
  assert.match(
    out,
    /\*\*Canonical instructions:\*\* https:\/\/agent-wrapped\.princepal\.dev\/skill\.md/,
  )
})