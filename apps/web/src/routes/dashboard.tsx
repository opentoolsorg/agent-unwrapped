import { createFileRoute } from '@tanstack/react-router'
import { PlaceholderPage } from '../components/PlaceholderPage'

export const Route = createFileRoute('/dashboard')({
  component: () => <PlaceholderPage title="Dashboard" phase="Phase 4" />,
})