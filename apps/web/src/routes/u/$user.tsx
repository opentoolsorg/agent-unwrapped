import { createFileRoute } from '@tanstack/react-router'
import { PlaceholderPage } from '../../components/PlaceholderPage'

export const Route = createFileRoute('/u/$user')({
  component: UserProfilePage,
})

function UserProfilePage() {
  const { user } = Route.useParams()
  return <PlaceholderPage title={`Profile: @${user}`} />
}