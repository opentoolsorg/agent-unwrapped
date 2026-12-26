import { Outlet, createFileRoute } from '@tanstack/react-router'
import { DocsChrome } from './-components/DocsChrome'

export const Route = createFileRoute('/docs')({
  component: DocsLayout,
})

function DocsLayout() {
  return (
    <DocsChrome>
      <Outlet />
    </DocsChrome>
  )
}