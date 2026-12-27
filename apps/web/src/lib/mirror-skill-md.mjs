/**
 * Mirror repo root skill.md for HTTP serving with the public site URL.
 *
 * @param {string} raw
 * @param {string} siteUrl
 * @returns {string}
 */
export function mirrorSkillMarkdown(raw, siteUrl) {
  const site = siteUrl.replace(/\/$/, '')
  const canonical = `${site}/skill.md`

  let content = raw.replace(
    /https:\/\/github\.com\/princepal9120\/agent-unwrapped\/skill\.md/g,
    canonical,
  )

  if (/^\*\*Canonical instructions:\*\* /m.test(content)) {
    content = content.replace(
      /^\*\*Canonical instructions:\*\* .+$/m,
      `**Canonical instructions:** ${canonical}`,
    )
  } else {
    content = content.replace(
      /^(# agent-unwrapped\n)/,
      `$1\n**Canonical instructions:** ${canonical}\n`,
    )
  }

  return content
}