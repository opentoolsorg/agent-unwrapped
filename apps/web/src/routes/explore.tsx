import { createFileRoute } from '@tanstack/react-router'
import { PlaceholderPage } from '../components/PlaceholderPage'

export const Route = createFileRoute('/explore')({
  component: () => <PlaceholderPage title="Explore community" />,
})