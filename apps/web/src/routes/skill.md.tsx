import { createFileRoute } from '@tanstack/react-router'
import { PlaceholderPage } from '../components/PlaceholderPage'

export const Route = createFileRoute('/skill/md')({
  component: () => <PlaceholderPage title="skill.md for agents" />,
})