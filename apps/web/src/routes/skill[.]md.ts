import { createFileRoute } from '@tanstack/react-router'

import { getSkillMarkdown } from '../lib/skill-content'

export const Route = createFileRoute('/skill.md')({
  server: {
    handlers: {
      GET: async () => {
        return new Response(getSkillMarkdown(), {
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'public, max-age=300',
          },
        })
      },
    },
  },
})