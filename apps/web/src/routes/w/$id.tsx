import { createFileRoute } from '@tanstack/react-router'
import { PlaceholderPage } from '../../components/PlaceholderPage'

export const Route = createFileRoute('/w/$id')({
  component: WrappedPage,
})

function WrappedPage() {
  const { id } = Route.useParams()
  return <PlaceholderPage title={`Wrapped ${id}`} />
}