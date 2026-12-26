import { createFileRoute } from '@tanstack/react-router'
import { PlaceholderPage } from '../components/PlaceholderPage'

export const Route = createFileRoute('/')({
  component: HomePage,
})

function HomePage() {
  return <PlaceholderPage title="Agent Wrapped" />
}