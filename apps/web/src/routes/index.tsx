import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({ component: Home })

function Home() {
  return (
    <main>
      <h1>Agent Wrapped</h1>
      <p>
        Agent instructions:{' '}
        <a href="/skill.md">/skill.md</a>
      </p>
    </main>
  )
}
